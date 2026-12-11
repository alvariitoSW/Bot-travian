/* AQVILA · Politeia · la ciudad 3D andable (Atenas, 594 a.C.). Módulo ES: abrir({ motor }) y cerrar().
   Sale de la maqueta gobierno/maquetas/pn0/puerto.js (PN0) sin el barco jugable. Arte real de 0 A.D. (Wildfire Games, CC BY-SA 3.0).
   Agua: Fresnel y una sola paleta de cielo (ideas de RD7b y FF1, reescritas). La lógica de la polis es del motor (js/politeia-motor.js):
   aquí solo se pinta, y aplicarMotor(M) pone la estación, el gobernante y lo que dicen las leyes. */
import { THREE } from './gfx/models.js';
import { preloadStatic, staticInstances, staticMesh } from './gfx/statics.js';
import * as UN from './gfx/units.js';

let actual = null;
export function cerrar() { if (actual) actual.cerrar(); }

const HTML = `<canvas id="pc-lienzo"></canvas><div id="pc-rotulos"></div><div id="pc-linea">Primavera · 594 a.C. · Solón, 44 años</div>
<button id="pc-salir" type="button">Salir</button><button id="pc-saltar" type="button" hidden>Saltar guía</button>
<button id="pc-mapa" type="button" aria-label="Ver el mapa de la ciudad"><svg viewBox="0 0 28 28" fill="none" stroke="#f1dca6" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 6l7-3 8 3 7-3v19l-7 3-8-3-7 3z"/><path d="M10 3v19M18 6v19"/></svg></button>
<div id="pc-avisos"></div><div id="pc-frase"></div><div id="pc-pista"></div><div id="pc-guia"></div><div id="pc-flecha" aria-hidden="true"><span>➤</span></div><div id="pc-toca" aria-hidden="true"><b></b></div><div id="pc-bocadillo"></div><div id="pc-pagina"><div class="pc-caja"></div></div><div id="pc-intro" hidden><div class="pc-intro-caja"><p class="pc-quien"><b>Solón</b><span class="pc-etq">personaje real · 40 años</span></p><p class="pc-intro-frase"></p><p class="pc-intro-pie"><span class="pc-intro-puntos"></span> Toca o desliza para seguir</p></div></div><div id="pc-fundido">LA CIUDAD</div>`;

/* PN7: estilos nuevos (línea de arriba con los ratos, presentación de Solón y «Saltar guía» junto a la guía), sin tocar css/ */
const CSS_PN7 = `#pc-linea{font-size:12px;line-height:1.25;text-align:center;padding:6px 12px;white-space:nowrap}
#pc-linea .pc-l2{display:block;font-size:13px;letter-spacing:.02em;color:#ffe08a}#pc-linea .pc-lsep{display:none}
#pc-linea .pc-l2 i{font-style:normal;color:#ffd23f;letter-spacing:.08em;text-shadow:0 0 4px #ffb40088}
@media (orientation:landscape){#pc-linea .pc-l2{display:inline;font-size:12px}#pc-linea .pc-lsep{display:inline}}
#pc-saltar{top:auto;left:50%;transform:translateX(-50%);bottom:calc(max(18px,env(safe-area-inset-bottom)) + 62px);font-size:12px;background:rgba(28,19,10,.45);border-color:rgba(217,189,126,.6)}
@media (orientation:landscape){#pc-saltar{left:auto;right:10px;transform:none;bottom:calc(max(18px,env(safe-area-inset-bottom)) + 46px)}}
#pc-intro{position:absolute;inset:0;z-index:7;display:block;touch-action:none;cursor:pointer}#pc-intro[hidden]{display:none}
#pc-intro .pc-intro-caja{position:absolute;left:10px;right:10px;bottom:max(12px,env(safe-area-inset-bottom));max-width:560px;margin:0 auto;padding:12px 16px 10px;border-radius:16px;color:#33200c;background:linear-gradient(#f3e6c3,#e3d0a0);border:2px solid #86642f;box-shadow:0 4px 18px #000a}
#pc-intro .pc-quien{margin:0 0 6px;display:flex;align-items:baseline;gap:8px}#pc-intro .pc-quien b{font:700 17px Cinzel,Georgia,serif;color:#6a1c14}
#pc-intro .pc-etq{font:italic 12px/1 Georgia,serif;color:#6b4a22;background:rgba(134,100,47,.16);border-radius:8px;padding:2px 7px}
#pc-intro .pc-intro-frase{margin:0 0 8px;font:18px/1.35 Georgia,serif;min-height:3.9em}
#pc-intro .pc-intro-pie{margin:0;font:13px/1 Georgia,serif;color:#6b4a22;display:flex;align-items:center;gap:10px}
#pc-intro .pc-intro-puntos{letter-spacing:4px;color:#6a1c14;font-size:15px}
@media (orientation:landscape){#pc-intro .pc-intro-caja{left:10px;right:auto;width:46%;max-width:420px;margin:0}#pc-intro .pc-intro-frase{font-size:16px;min-height:0}}
#pc-flecha{position:absolute;left:0;top:0;width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;background:rgba(28,19,10,.8);border:2px solid #ffcf3a;color:#ffcf3a;display:none;align-items:center;justify-content:center;font-size:26px;line-height:1;pointer-events:none;z-index:5;box-shadow:0 0 14px #ffcf3a99}#pc-flecha span{display:block}
#pc-toca{position:absolute;left:0;top:0;width:0;height:0;display:none;pointer-events:none;z-index:5}
#pc-bocadillo .pc-ultimo{margin:0 0 7px;padding:6px 10px;border-radius:10px;background:#6a1c14;color:#ffe08a;font:700 15px/1.25 Georgia,serif}
#pc-pagina.pc-mundo{inset:auto 0 0 0;background:none;padding:0 10px max(10px,env(safe-area-inset-bottom));pointer-events:none;animation:none}
#pc-pagina.pc-mundo .pc-caja{pointer-events:auto;width:min(100%,520px);margin:0 auto;padding:9px 13px 10px;background:rgba(243,230,195,.9);border-width:1.5px;box-shadow:0 3px 14px #0008}
#pc-pagina.pc-mundo h2{font-size:15px;margin:0 0 4px}#pc-pagina.pc-mundo p{font-size:14.5px;line-height:1.3;margin:0 0 3px}
#pc-pagina.pc-mundo .pc-bots{margin-top:7px}#pc-pagina.pc-mundo button{padding:9px;font-size:16px}
@media (orientation:landscape){#pc-pagina.pc-mundo{padding:0 10px 8px}#pc-pagina.pc-mundo .pc-caja{width:min(100%,600px);display:grid;grid-template-columns:1fr auto;column-gap:12px;align-items:end;padding:7px 12px}#pc-pagina.pc-mundo .pc-caja>*:not(.pc-bots){grid-column:1}#pc-pagina.pc-mundo .pc-bots{grid-column:2;grid-row:1/span 4;margin:0}#pc-pagina.pc-mundo p{font-size:13.5px;margin:0 0 2px}#pc-pagina.pc-mundo h2{font-size:14px}}
#pc-toca b{position:absolute;bottom:0;left:0;transform:translateX(-50%);white-space:nowrap;font:700 15px Georgia,serif;color:#ffe08a;background:rgba(28,19,10,.85);border:1px solid #ffcf3a;border-radius:10px;padding:5px 11px;box-shadow:0 0 10px #ffcf3a88}`;   /* PN7f: ayuda «Toca a …» sobre quien te espera (hablar es tocarle; ya no se mantiene el dedo) */   /* PN7b: flecha al borde que apunta al aro de la guía cuando no se ve */

/* PN9 (CA4): el salto de años sobre la ciudad: título grande arriba y una línea; la capa tapa los toques mientras dura (unos segundos) */
const CSS_PN9 = `#pc-salto{position:absolute;inset:0;z-index:8;pointer-events:auto;touch-action:none}#pc-salto[hidden]{display:none}
#pc-salto .pc-salto-caja{position:absolute;left:8px;right:8px;top:calc(13% + env(safe-area-inset-top));margin:0 auto;max-width:560px;padding:14px 14px 16px;text-align:center;color:#fff6dc;text-shadow:0 2px 5px #000,0 0 12px #000;background:radial-gradient(ellipse at center,rgba(22,14,6,.62) 0%,rgba(22,14,6,.38) 55%,rgba(22,14,6,0) 75%)}
#pc-salto b{display:block;font:700 31px/1.15 Cinzel,Georgia,serif;letter-spacing:.03em;color:#ffe7a8}
#pc-salto p{margin:10px auto 0;font:19px/1.35 Georgia,serif}#pc-salto p:empty{display:none}#pc-salto b:empty{display:none}
#pc-salto.pc-abajo .pc-salto-caja{top:auto;bottom:calc(7% + env(safe-area-inset-bottom))}
#pc-salto .pc-ent{animation:pcSaltoEnt .7s ease-out}@keyframes pcSaltoEnt{from{opacity:0;transform:translateY(8px)}}
@media (orientation:landscape){#pc-salto .pc-salto-caja{top:54px;padding:8px 14px 10px}#pc-salto b{font-size:25px}#pc-salto p{font-size:17px;margin-top:5px}}`;

/* PN10b (CA15 · E8–E9): la votación en el mundo. Franja abajo (quién habla y su frase, ≤ 2 líneas), contador encima y los tres argumentos */
const HTML_PN10 = '<div id="pc-paseo-rot" hidden></div><div id="pc-asam" hidden><div class="pa-abajo"><div class="pa-cuenta"></div><div class="pa-franja"><b></b><p></p></div><div class="pa-args"></div></div></div>';
const CSS_PN10 = `#pc-bocadillo.pc-gua{max-height:min(66vh,560px);overflow-y:auto;padding:8px 12px 0}#pc-bocadillo.pc-gua .pc-frase{font-size:16px;margin:0 0 6px}#pc-bocadillo.pc-gua .pc-frases{gap:5px}#pc-bocadillo.pc-gua button{padding-top:5px;padding-bottom:5px}#pc-bocadillo.pc-gua button.pc-no{position:sticky;bottom:0;margin-bottom:8px;background:#e8d6a8;padding:6px 10px;justify-content:center}
@media (orientation:landscape){#pc-bocadillo.pc-gua{left:8px;right:auto;width:min(58vw,520px);max-width:none;max-height:calc(100vh - 70px);padding:6px 10px 0}#pc-bocadillo.pc-gua .pc-frase,#pc-bocadillo.pc-gua .pc-vuelta{font-size:13px;line-height:1.25;margin:0 0 4px}#pc-bocadillo.pc-gua .pc-quien{margin:0 0 3px}#pc-bocadillo.pc-gua .pc-frases{display:grid;grid-template-columns:1fr 1fr;gap:5px}#pc-bocadillo.pc-gua button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:0;padding:5px 9px;min-height:0;font-size:14px;font-weight:bold;line-height:1.2}#pc-bocadillo.pc-gua button small{display:block;width:auto;max-width:none;min-width:0;flex:none;align-self:stretch;font-size:12px;font-weight:normal;line-height:1.2;text-align:left;margin:2px 0 0}#pc-bocadillo.pc-gua button.pc-no{position:static;grid-column:1/-1;width:100%;height:30px;min-height:0;padding:0 9px;align-items:center;justify-content:center;margin:0 0 6px}}   /* PN12d: tumbado, bocadillo ancho a la izquierda; en cada opción el título arriba y la pista debajo a todo el ancho: todo cabe sin desplazar */
#pc-ciudad.pa-on :is(#pc-guia,#pc-flecha,#pc-saltar,#pc-toca,#pc-pista,#pc-frase,#pc-rotulos,#pc-avisos){display:none!important}
#pc-paseo-rot{position:absolute;left:12px;right:12px;top:calc(56px + env(safe-area-inset-top));z-index:9;margin:0 auto;max-width:520px;text-align:center;background:rgba(26,17,8,.84);border:1px solid #c9a24a;border-radius:12px;padding:9px 12px;color:#ffe08a;font:700 18px/1.3 Georgia,serif;pointer-events:none}#pc-paseo-rot[hidden]{display:none}
#pc-asam{position:absolute;inset:0;z-index:8;pointer-events:auto;touch-action:none}#pc-asam[hidden]{display:none}
#pc-asam .pa-abajo{position:absolute;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));max-width:560px;margin:0 auto}
#pc-asam .pa-franja{background:rgba(26,17,8,.84);border:1px solid #c9a24a;border-radius:12px;padding:8px 12px 9px;color:#fff6dc}
#pc-asam .pa-franja b{display:block;font:700 15px/1.25 Georgia,serif;color:#ffe08a}
#pc-asam .pa-franja p{margin:3px 0 0;font:17px/1.3 Georgia,serif;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:clip}
#pc-asam.pa-si .pa-franja b,#pc-asam.pa-no .pa-franja b{font:700 26px/1.2 Cinzel,Georgia,serif}#pc-asam.pa-si .pa-franja b{color:#bff0a0}#pc-asam.pa-no .pa-franja b{color:#ffab8a}
#pc-asam .pa-cuenta{text-align:center;font:700 30px/1.2 Cinzel,Georgia,serif;color:#fff;text-shadow:0 2px 6px #000,0 0 14px #000;margin-bottom:6px}#pc-asam .pa-cuenta:empty{display:none}
#pc-asam.pa-sal .pa-franja p{-webkit-line-clamp:4}#pc-asam .pa-args:empty{display:none}#pc-asam .pa-args button{display:block;width:100%;margin-top:7px;padding:8px 12px;text-align:left;border-radius:12px;border:2px solid #ffcf3a;background:rgba(40,27,12,.94);color:#fff6dc;font:16px Georgia,serif;box-shadow:0 0 10px #ffcf3a55}
#pc-asam .pa-args b{display:block;font:700 18px Georgia,serif;color:#ffe08a}#pc-asam .pa-args i{display:block;font-size:15px;margin-top:2px}#pc-asam .pa-args small{display:block;font-size:14px;color:#d8f0b0;margin-top:3px}
@media (orientation:landscape){#pc-asam .pa-abajo{right:auto;width:38%;max-width:360px}#pc-asam .pa-franja p{font-size:15px}#pc-asam .pa-franja{padding:6px 10px}#pc-asam .pa-cuenta{font-size:24px;margin-bottom:3px}
#pc-asam .pa-args button{margin-top:4px;padding:5px 10px}#pc-asam .pa-args b{font-size:15px}#pc-asam .pa-args i{font-size:13px}#pc-asam .pa-args small{font-size:12.5px;margin-top:1px}#pc-asam.pa-si .pa-franja b,#pc-asam.pa-no .pa-franja b{font-size:21px}}`;

export function abrir(opciones) {
  cerrar();
  if (!document.querySelector('link[data-pc-css]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/politeia-ciudad.css'; l.dataset.pcCss = '1'; document.head.appendChild(l); }
  if (!document.getElementById('pc-css-pn7')) { const st = document.createElement('style'); st.id = 'pc-css-pn7'; st.textContent = CSS_PN7; document.head.appendChild(st); }
  if (!document.getElementById('pc-css-pn10')) { const st = document.createElement('style'); st.id = 'pc-css-pn10'; st.textContent = CSS_PN10; document.head.appendChild(st); }
  if (!document.getElementById('pc-css-pn9')) { const st = document.createElement('style'); st.id = 'pc-css-pn9'; st.textContent = CSS_PN9; document.head.appendChild(st); }
  const R = document.createElement('div'); R.id = 'pc-ciudad'; R.innerHTML = HTML + '<div id="pc-salto" hidden><div class="pc-salto-caja"><b></b><p></p></div></div>' + HTML_PN10; document.body.appendChild(R);
  const o = crearCiudad(opciones || {}, R); actual = o; return o;
}

function crearCiudad(opciones, R) {

  const $ = (id) => document.getElementById('pc-' + id);
  const ev = []; const onW = (t, f) => { addEventListener(t, f); ev.push([t, f]); };
  let muerto = false, raf = 0, tPista = 0, ultM = null;
  const ANIO = 594;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  let sem = 594; const azar = () => { sem = (sem * 1664525 + 1013904223) >>> 0; return sem / 4294967296; };

  /* ---------------- terreno por fórmula: mar al sur (+z), colina del santuario al norte (-z) ---------------- */
  const LUG = {
    puerto: { n: 'Puerto', x: -3, z: 32 }, agora: { n: 'Ágora', x: 4, z: 0 }, casa: { n: 'Tu casa', x: 18, z: 0 }, consejo: { n: 'Consejo', x: -12, z: -20 }, asamblea: { n: 'Asamblea', x: -22, z: -2 },
    santuario: { n: 'Santuario', x: 0, z: -57 }, nobles: { n: 'Casas nobles', x: -37, z: -28 }, puerta: { n: 'Puerta', x: 32, z: 6 },
  };
  function alturaBruta(x, z) {
    const colina = 28 * Math.tanh(1.6 * Math.exp(-(x * x / 2300 + (z + 62) * (z + 62) / 1500)));
    const llano = -2.5 + 5.1 * sstep(40, 17, z) - 0.15 * Math.max(0, z - 40) + 0.028 * Math.max(0, -z - 20);
    const montes = 30 * Math.exp(-((x - 105) ** 2 / 3200 + (z + 120) ** 2 / 4000)) + 34 * Math.exp(-((x + 110) ** 2 / 3200 + (z + 115) ** 2 / 4000));
    const ruido = 0.28 * Math.sin(x * 0.11) * Math.cos(z * 0.13) + 0.16 * Math.sin(x * 0.31 + z * 0.23);
    const borde = Math.max(sstep(112, 148, Math.abs(x)) * sstep(64, 44, z), sstep(-135, -168, z));
    return lerp(colina + llano + montes + ruido, 1.6, borde);
  }
  const Hsan = alturaBruta(LUG.santuario.x, LUG.santuario.z) - 0.4, Hag = alturaBruta(LUG.agora.x, LUG.agora.z);
  const Has = alturaBruta(LUG.asamblea.x, LUG.asamblea.z);
  function H(x, z) {
    let h = alturaBruta(x, z);
    h = lerp(Hsan, h, sstep(8, 17, Math.hypot(x - LUG.santuario.x, (z - LUG.santuario.z) * 0.85)));   // explanada del santuario
    h = lerp(Hag, h, sstep(7.5, 14, Math.hypot(x - LUG.agora.x, z - LUG.agora.z)));                     // ágora plana
    h = lerp(Has, h, sstep(6, 11, Math.hypot(x - LUG.asamblea.x, z - LUG.asamblea.z)));                  // explanada de la asamblea
    return h;
  }
  const HM = alturaBruta(LUG.casa.x, LUG.casa.z);

  /* ---------------- caminos (con ligera sinuosidad); los vecinos andan por ellos ---------------- */
  const CAM0 = [
    [[0, 24], [1, 14], [4, 5], [4, 0]], [[0, 24], [-2, 28], [-3, 33]], [[4, 0], [-10, -4], [-22, -14], [-30, -21], [-37, -28]], [[4, 0], [10, -1], [17.6, 0.2]], [[4, 0], [-8, 0], [-16, -1], [-22, -2]],
    [[4, 0], [-1, -9], [-7, -14], [-12, -20]], [[-12, -20], [-10, -34], [-5, -46], [0, -57]], [[4, 0], [15, 5], [24, 7], [32, 6]], [[4, 0], [9, -10], [13, -17], [3, -28], [-10, -34]],
  ];
  const nodos = [], ady = [];
  const idNodo = (x, z) => { let i = nodos.findIndex((n) => Math.hypot(n[0] - x, n[1] - z) < 0.6); if (i < 0) { nodos.push([x, z]); ady.push([]); i = nodos.length - 1; } return i; };
  const CAMINOS = CAM0.map((c) => {
    const o = [];
    for (let k = 0; k < c.length - 1; k++) {
      const a = c[k], b = c[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / 3.2)), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
      for (let i = (k ? 1 : 0); i <= n; i++) { const t = i / n, f = (i === 0 || i === n) ? 0 : Math.sin(a[0] * 3.1 + a[1] * 1.7 + i * 1.9) * 0.9; o.push([lerp(a[0], b[0], t) + nx * f, lerp(a[1], b[1], t) + nz * f]); }
    }
    let prev = -1; for (const p of o) { const i = idNodo(p[0], p[1]); if (prev >= 0 && prev !== i) { ady[prev].push(i); ady[i].push(prev); } prev = i; }
    return o;
  });
  function distSeg(px, pz, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1, t = clamp(((px - a[0]) * dx + (pz - a[1]) * dz) / l2, 0, 1); return Math.hypot(px - (a[0] + t * dx), pz - (a[1] + t * dz)); }
  const distCamino = (x, z) => { let m = 99; for (const c of CAMINOS) for (let i = 0; i < c.length - 1; i++) m = Math.min(m, distSeg(x, z, c[i], c[i + 1])); return m; };
  function ruta(a, b) {                                                   // Dijkstra mínimo por los nodos
    const d = nodos.map(() => 1e9), pr = nodos.map(() => -1), vis = nodos.map(() => false); d[a] = 0;
    for (;;) { let u = -1; for (let i = 0; i < d.length; i++) if (!vis[i] && (u < 0 || d[i] < d[u])) u = i; if (u < 0 || d[u] > 1e8 || u === b) break; vis[u] = true;
      for (const v of ady[u]) { const w = d[u] + Math.hypot(nodos[u][0] - nodos[v][0], nodos[u][1] - nodos[v][1]); if (w < d[v]) { d[v] = w; pr[v] = u; } } }
    const r = []; for (let i = b; i >= 0; i = pr[i]) { r.unshift(nodos[i]); if (i === a) break; } return r;
  }
  const nodoCerca = (x, z) => { let m = 0; nodos.forEach((n, i) => { if (Math.hypot(n[0] - x, n[1] - z) < Math.hypot(nodos[m][0] - x, nodos[m][1] - z)) m = i; }); return m; };

  /* campos junto a la ciudad: verde (regado) y seco (en barbecho) */
  const CAMPOS = [
    { t: 'verde', x: -31, z: 14, w: 24, h: 13, r: 0.12 }, { t: 'verde', x: -24, z: 29, w: 0, h: 0, r: 0 },
    { t: 'seco', x: 31, z: 16, w: 22, h: 12, r: -0.1 },
  ];
  CAMPOS.pop(); CAMPOS.splice(1, 1);
  const enCampo = (x, z, m = 0) => CAMPOS.some((c) => { const dx = x - c.x, dz = z - c.z, co = Math.cos(c.r), si = Math.sin(c.r); return Math.abs(dx * co + dz * si) < c.w / 2 + m && Math.abs(-dx * si + dz * co) < c.h / 2 + m; });

  /* ---------------- escena, render nítido ---------------- */
  const lienzo = $('lienzo');
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const NIEBLA = 0xd6e6ee;
  scene.fog = new THREE.Fog(NIEBLA, 190, 640);
  const camera = new THREE.PerspectiveCamera(52, 1, 0.2, 1500);
  const hemi = new THREE.HemisphereLight(0xdcecff, 0x8a7a55, 1.25);
  const sol = new THREE.DirectionalLight(0xfff0d0, 2.7);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.06; sol.shadow.radius = 2.2;
  const SOLDIR = new THREE.Vector3(-0.55, 0.78, 0.42).normalize(); const SOL0 = SOLDIR.clone();
  const sc = sol.shadow.camera; sc.near = 1; sc.far = 220;
  function cajaSombra(r) { sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.updateProjectionMatrix(); }
  cajaSombra(34);
  scene.add(hemi, sol, sol.target);

  const cieloMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSol: { value: SOLDIR.clone() }, uGris: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `varying vec3 vD; uniform vec3 uSol; uniform float uGris; void main(){ vec3 d=normalize(vD); float h=clamp(d.y,0.0,1.0);
      vec3 c=mix(vec3(0.84,0.91,0.95),vec3(0.27,0.55,0.86),pow(h,0.5)); float s=max(dot(d,normalize(uSol)),0.0);
      c+=vec3(1.0,0.92,0.7)*(pow(s,8.0)*0.22+smoothstep(0.99982,0.99992,s)*1.6); c=mix(c,vec3(0.84,0.91,0.95),smoothstep(0.0,-0.1,d.y)); c=mix(c,vec3(dot(c,vec3(0.3,0.59,0.11)))*vec3(0.9,0.95,1.02),uGris); gl_FragColor=vec4(c,1.0); }` });
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(1200, 24, 14), cieloMat); cielo.renderOrder = -10; cielo.frustumCulled = false; scene.add(cielo);

  /* texturas reales de 0 A.D. */
  const cargador = new THREE.TextureLoader();
  const tex = (f, srgb = true) => { const t = cargador.load('assets/static/' + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const T = { grass: tex('terr_grass.webp'), dry: tex('terr_dry.webp'), dirt: tex('terr_dirt.webp'), paving: tex('terr_paving.webp'), sand: tex('terr_sand.webp'), farm: tex('terr_farm.webp') };

  /* máscaras: caminos/ágora/explanadas (R tierra, G losas) y campos (R verde, G seco) dibujadas en un lienzo */
  const MX0 = -150, MXW = 300, MZ0 = -170, MZW = 240, MPX = 1200, MPZ = 960;
  function lienzoMasc() { const c = document.createElement('canvas'); c.width = MPX; c.height = MPZ; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, MPX, MPZ); g.globalCompositeOperation = 'lighter'; return [c, g]; }
  const px = (x) => (x - MX0) / MXW * MPX, pz = (z) => (z - MZ0) / MZW * MPZ, esc = MPX / MXW;
  const [cv1, g1] = lienzoMasc(), [cv2, g2] = lienzoMasc();
  g1.lineCap = g1.lineJoin = 'round';
  for (const c of CAMINOS) for (const [w, a] of [[4.2, 0.28], [3.3, 0.4], [2.5, 0.55]]) { g1.strokeStyle = `rgba(255,0,0,${a})`; g1.lineWidth = w * esc; g1.beginPath(); c.forEach((p, i) => (i ? g1.lineTo(px(p[0]), pz(p[1])) : g1.moveTo(px(p[0]), pz(p[1])))); g1.stroke(); }
  function disco(g, x, z, r, rgb, suave) { const gr = g.createRadialGradient(px(x), pz(z), r * esc * (1 - suave), px(x), pz(z), r * esc); gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.beginPath(); g.arc(px(x), pz(z), r * esc, 0, 7); g.fill(); }
  disco(g1, LUG.agora.x, LUG.agora.z, 9.2, '255,0,0', 0.28);                                                    // ágora de tierra
  disco(g1, LUG.asamblea.x, LUG.asamblea.z, 7.8, '255,0,0', 0.3);                                            // explanada de la asamblea
  disco(g1, LUG.santuario.x, LUG.santuario.z + 1, 9.5, '0,255,0', 0.12); disco(g1, LUG.consejo.x, LUG.consejo.z + 4, 4.6, '0,255,0', 0.15);
  disco(g1, 0, 26, 7, '255,0,0', 0.5);
  for (const c of CAMPOS) { g2.save(); g2.translate(px(c.x), pz(c.z)); g2.rotate(c.r); g2.filter = 'blur(' + (0.35 * esc) + 'px)'; g2.fillStyle = c.t === 'verde' ? '#f00' : '#0f0'; g2.fillRect(-c.w / 2 * esc, -c.h / 2 * esc, c.w * esc, c.h * esc); g2.restore(); }
  const mascara = (cv) => { const t = new THREE.CanvasTexture(cv); t.flipY = false; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };

  const SX = 150, SZ0 = -168, SZ1 = 96, NX = 300, NZ = Math.round(SZ1 - SZ0);
  const tg = new THREE.PlaneGeometry(2 * SX, SZ1 - SZ0, NX, NZ).rotateX(-Math.PI / 2); tg.translate(0, 0, (SZ0 + SZ1) / 2);
  { const p = tg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i))); tg.computeVertexNormals(); }
  const secoU = { value: 0 }; let secoMeta = 0;   /* 0 = campos verdes, 1 = secos (hambre) */
  const terrMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  terrMat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uM1: { value: mascara(cv1) }, uM2: { value: mascara(cv2) }, uGrass: { value: T.grass }, uDry: { value: T.dry }, uDirt: { value: T.dirt }, uPav: { value: T.paving }, uSand: { value: T.sand }, uFarm: { value: T.farm }, uSeco: secoU });
    sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP = (modelMatrix * vec4(position,1.0)).xyz;');
    sh.fragmentShader = `varying vec3 vWP; uniform float uSeco; uniform sampler2D uM1,uM2,uGrass,uDry,uDirt,uPav,uSand,uFarm;\n` + sh.fragmentShader.replace('#include <map_fragment>', `
      vec2 p = vWP.xz; vec2 mu = vec2((p.x - (${MX0}.0)) / ${MXW}.0, (p.y - (${MZ0}.0)) / ${MZW}.0);
      vec4 m1 = texture2D(uM1, mu), m2 = texture2D(uM2, mu);
      float macro = 0.78 + 0.5 * texture2D(uDry, p / 37.0).g;
      vec3 gra = texture2D(uGrass, p / 4.2).rgb * texture2D(uGrass, p / 1.3).rgb * 1.9 * macro;
      vec3 dry = texture2D(uDry, p / 4.6).rgb * (0.85 + 0.3 * texture2D(uDry, p / 1.5).r) * macro;
      vec3 dirt = texture2D(uDirt, p / 2.6).rgb * texture2D(uDirt, p / 0.9).rgb * 1.7;
      vec3 pav = texture2D(uPav, p / 2.4).rgb;
      vec3 san = texture2D(uSand, p / 3.0).rgb * 1.05;
      vec3 fm = texture2D(uFarm, p / 2.4).rgb;
      vec3 nrm = normalize(cross(dFdx(vWP), dFdy(vWP)));
      float h = vWP.y, ruido = texture2D(uDry, p / 53.0 + 0.3).r;
      float wSeco = clamp(smoothstep(16.0, 34.0, h) * 0.7 + smoothstep(0.78, 0.6, abs(nrm.y)) * 0.8 + (ruido - 0.55) * 0.8, 0.0, 1.0);
      vec3 col = mix(gra * vec3(0.92, 1.0, 0.78), dry, wSeco);
      col = mix(san * vec3(1.0, 0.96, 0.88), col, smoothstep(0.35, 1.7, h));
      col = mix(col * vec3(0.7, 0.72, 0.7), col, smoothstep(-1.5, 0.1, h));
      float surco = 0.8 + 0.2 * sin(dot(p, vec2(0.994, 0.1)) * 5.2);
      col = mix(col, mix(gra * vec3(0.7, 1.12, 0.45) * 1.15, dry * vec3(1.25, 1.0, 0.5), uSeco) * surco, m2.r);
      col = mix(col, fm * vec3(1.05, 0.95, 0.8) * surco, m2.g);
      col = mix(col, dirt, clamp(m1.r * 1.15, 0.0, 1.0));
      col = mix(col, pav, clamp(m1.g * 1.2, 0.0, 1.0));
      diffuseColor.rgb *= col;`);
  };
  const terreno = new THREE.Mesh(tg, terrMat); terreno.receiveShadow = true; scene.add(terreno);
  const lejos = new THREE.Mesh(new THREE.PlaneGeometry(4000, 2200).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x8c8c5c })); lejos.position.y = 1.2; lejos.position.z = -1100 + 15; scene.add(lejos);
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(5000, 3000).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1d5872, fog: true })); fondo.position.set(0, -6.5, 1400); scene.add(fondo);
  const aguaN = tex('water_norm.webp', false);
  /* agua: el cielo un punto más oscuro (Fresnel de Schlick), ondas que se apagan a lo lejos, camino de brillos bajo el sol;
     cerca de la playa deja ver la arena (transparencia según lo hondo). Ideas de RD7b/FF1 (MIT), escritas aquí. */
  const aguaMat = new THREE.ShaderMaterial({ transparent: true, fog: true, depthWrite: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uN: { value: null }, uT: { value: 0 }, uSol: { value: SOLDIR.clone() } }]),
    vertexShader: `varying vec3 vWP;
      #include <fog_pars_vertex>
      void main(){ vec4 w = modelMatrix * vec4(position,1.0); vWP = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform sampler2D uN; uniform float uT; uniform vec3 uSol; varying vec3 vWP;
      #include <fog_pars_fragment>
      float hondo(vec2 p){ float x = p.x, z = p.y; float s = clamp((z-40.0)/(17.0-40.0),0.0,1.0); s = s*s*(3.0-2.0*s);
        float ll = -2.5 + 5.1*s - 0.15*max(0.0,z-40.0); return ll; }
      void main(){
        vec2 p = vWP.xz; vec3 V = normalize(cameraPosition - vWP); float dist = length(cameraPosition - vWP);
        vec3 a = texture2D(uN, p/19.0 + vec2(uT*0.011, uT*0.007)).xyz*2.0-1.0;
        vec3 b = texture2D(uN, p/6.3 + vec2(-uT*0.017, uT*0.012)).xyz*2.0-1.0;
        vec3 c = texture2D(uN, p/71.0 + vec2(uT*0.004, -uT*0.003)).xyz*2.0-1.0;
        float fino = 1.0 - smoothstep(30.0, 160.0, dist);
        vec3 n = normalize(vec3((a.x + b.x*0.7*fino + c.x*1.2)*0.55, 3.2, (a.y + b.y*0.7*fino + c.y*1.2)*0.55));
        n = normalize(mix(n, vec3(0.0,1.0,0.0), smoothstep(250.0, 900.0, dist)*0.8));
        float F = 0.02 + 0.98*pow(1.0 - max(dot(n, V), 0.0), 5.0);
        vec3 R = reflect(-V, n); R.y = abs(R.y);
        float h = clamp(R.y, 0.0, 1.0);
        vec3 cielo = mix(vec3(0.84,0.91,0.95), vec3(0.27,0.55,0.86), pow(h,0.5));
        vec3 hondoCol = vec3(0.04,0.20,0.27), bajo = vec3(0.16,0.50,0.50);
        float prof = -hondo(p); float somero = 1.0 - smoothstep(0.3, 3.2, prof);
        vec3 col = mix(mix(hondoCol, bajo, somero), cielo, F);
        vec3 S = normalize(uSol); float sd = max(dot(R, S), 0.0);
        col += vec3(1.0,0.92,0.74) * (pow(sd, 1600.0)*6.0 + pow(sd, 160.0)*0.35);
        float alfa = mix(0.45, 1.0, smoothstep(0.2, 2.6, prof));
        gl_FragColor = vec4(col, alfa);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` });
  aguaMat.uniforms.uN.value = aguaN;
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(5000, 3000, 1, 1).rotateX(-Math.PI / 2), aguaMat);
  mar.position.set(0, 0, 1460); mar.renderOrder = 1; scene.add(mar);
  /* islas a lo lejos: Salamina al oeste y Egina al sur, con su monte (Oros); relieve por fórmula y la misma tierra seca */
  function isla(cx, cz, rx, rz, alto, semilla) {
    const cols = [];
    const geo = new THREE.PlaneGeometry(2, 2, 90, 90).rotateX(-Math.PI / 2); const P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) { const u = P.getX(i), v = P.getZ(i), r = Math.hypot(u, v), ang = Math.atan2(v, u);
      const borde = 1 + 0.18 * Math.sin(ang * 3 + semilla) + 0.1 * Math.sin(ang * 7 + semilla * 2);
      const k = Math.max(0, 1 - r / borde); const ru = 0.5 + 0.5 * Math.sin(u * 9 + semilla) * Math.cos(v * 7 - semilla);
      const y = k <= 0 ? -6 : alto * Math.pow(k, 1.3) * (0.82 + 0.3 * ru) - 0.5 + Math.min(1, k * 14) * 0.6;
      P.setXYZ(i, cx + u * rx, y, cz + v * rz);
      const c = new THREE.Color(); const bruma = Math.min(0.62, Math.hypot(cx, cz) / 1300); if (y < 1.2) c.setRGB(0.80, 0.70, 0.52); else c.setRGB(0.40 + 0.10 * ru, 0.40 + 0.07 * ru, 0.27); if (y > 1.2 && ru > 0.45 && y < alto * 0.75) c.setRGB(0.30, 0.36, 0.20); c.lerp(new THREE.Color(0.74, 0.83, 0.90), bruma); cols.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, fog: false })); scene.add(m); return m;
  }
  isla(-470, 210, 230, 120, 70, 1.3);           // Salamina
  isla(-210, 860, 190, 120, 48, 4.1);            // Egina
  isla(330, 760, 160, 60, 40, 2.2);             // costa del Ática hacia el cabo Sunio (a la izquierda al salir)
  isla(-330, -300, 260, 110, 95, 5.3);          // Egáleo, detrás de la ciudad
  isla(330, -280, 240, 120, 120, 3.7);          // Himeto
  lejos.visible = true;

  /* ---------------- colocación de piezas reales ---------------- */
  const S = 0.5;                                                          // escala de las piezas de 0 A.D.
  const obst = [];                                                        // círculos que no se atraviesan
  const listas = {}, genero = {};                                        // genero: mercancía de los puestos del ágora (se quita con el hambre)
  function poner(clave, x, z, yaw, k, dy = 0, y = null, dest = listas) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, (y === null ? H(x, z) : y) + dy, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(k, k, k));
    (dest[clave] ||= []).push(m);
  }
  function libre(x, z, mCam, mObs) { if (distCamino(x, z) < mCam) return false; if (Math.hypot(x - LUG.asamblea.x, z - LUG.asamblea.z) < 9.8) return false; if (enCampo(x, z, 2)) return false; for (const o of obst) if (Math.hypot(o.x - x, o.z - z) < o.r + mObs) return false; return true; }
  const pend = (x, z) => Math.hypot(H(x + 1.5, z) - H(x - 1.5, z), H(x, z + 1.5) - H(x, z - 1.5)) / 3;
  const FRENTE = 0;                                                       // giro del modelo para que la fachada mire cuesta abajo

  /* casas en terrazas sobre la ladera */
  const casasPos = [];
  const CASAS = ['grie_casa', 'grie_casa_b', 'grie_casa_c', 'grie_casa_d', 'grie_casa_e'];
  function casa(x, z, k, tipo) {
    const gx = H(x - 1, z) - H(x + 1, z), gz = H(x, z - 1) - H(x, z + 1);                          // hacia dónde baja el terreno
    let dx = gx * 6 + (azar() - 0.5) * 0.4, dz = gz * 6 + 1.0; const yaw = Math.atan2(dx, dz) * 0.7 + FRENTE;
    let ym = 0; for (const [a, b] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]) ym += H(x + a, z + b); ym /= 4;
    poner(tipo, x, z, yaw, S * k, 0.15, ym); obst.push({ x, z, r: 3.9 * k }); casasPos.push({ x, z, y: ym, k });
  }
  /* PN7b: tu casa, algo mayor, al borde del ágora (antes en un patio cerrado en la ladera): desde su puerta se ve el ágora con gente y humo (E3) */
  const CASA_C = { x: LUG.casa.x + 5.5, z: LUG.casa.z - 5 }; casa(CASA_C.x, CASA_C.z, 1.2, 'grie_casa_c');
  casa(LUG.consejo.x - 5, LUG.consejo.z + 1, 1.35, 'grie_casa_e'); casa(LUG.consejo.x + 5.5, LUG.consejo.z + 1.5, 1.2, 'grie_casa_b');
  casa(LUG.nobles.x - 3, LUG.nobles.z + 2, 1.55, 'grie_casa_e'); casa(LUG.nobles.x + 6.5, LUG.nobles.z - 1, 1.4, 'grie_casa_c'); casa(LUG.nobles.x + 0.5, LUG.nobles.z - 8, 1.45, 'grie_casa_d');   // la de Megacles y sus iguales
  for (let i = 0, n = 0; n < 31 && i < 6000; i++) {
    const x = -46 + azar() * 92, z = -48 + azar() * 66, h = H(x, z);
    if (h < 2.2 || pend(x, z) > 0.55 || !libre(x, z, 4.6, 5.4) || Math.hypot(x - LUG.agora.x, z - LUG.agora.z) < 12.5 || Math.hypot(x - LUG.santuario.x, z - LUG.santuario.z) < 17) continue;
    if (Math.hypot(x - 0, z - 26) < 8 || Math.hypot(x - LUG.consejo.x, z - LUG.consejo.z) < 8 || Math.hypot(x - LUG.casa.x - 2, z - LUG.casa.z) < 11 || Math.hypot(x - LUG.nobles.x, z - LUG.nobles.z) < 14) continue;
    if (Math.abs(x) > 42 - (z + 48) * 0.1) continue;
    casa(x, z, 0.9 + azar() * 0.22, CASAS[n % 5]); n++;
  }

  /* santuario de Atenea: templo arcaico pequeño en lo alto */
  poner('grie_templo', LUG.santuario.x, LUG.santuario.z + 1.5, 0 + FRENTE, 0.34, 0.1, Hsan); obst.push({ x: LUG.santuario.x, z: LUG.santuario.z + 1.5, r: 5.4 });
  for (const [x, z] of [[-9, -52], [9, -52], [-10, -62], [10, -62], [-7, -66], [7, -66]]) poner('cipres', LUG.santuario.x + x, LUG.santuario.z + z + 4, azar() * 6, 0.62 + azar() * 0.2, 0, Hsan);

  /* ágora: puestos con toldo, fuente, carreta y mercancías */
  const A = LUG.agora; const toldos = []; const postes = [];
  const PUESTOS = [[-6.8, -0.6], [-5.2, -5.2], [-1.0, -7.2], [4.0, -7.0], [7.8, -3.6], [8.6, 1.8]];
  function puesto(x, z, yaw, y0, i) {
    poner('prop_mesa', x, z, yaw, 0.56, 0, y0); obst.push({ x, z, r: 1.7 });
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const sobre = (clave, a, b, k, dy = 0, g = 0) => poner(clave, x + a * c + b * s, z - a * s + b * c, g + azar() * 6, k, dy, y0, genero);
    if (i % 3 === 0) { sobre('prop_cesto', -0.7, 0.1, 0.55, 0.9); sobre('prop_cesto', 0.4, -0.1, 0.5, 0.9); sobre('prop_cesto', 0.95, 0.2, 0.5, 0.9); }
    else if (i % 3 === 1) { sobre('prop_vaso', -0.8, 0, 0.42, 0.9); sobre('prop_vaso', 0, 0.1, 0.5, 0.9); sobre('prop_vaso', 0.8, -0.1, 0.42, 0.9); }
    else { sobre('prop_cesto', -0.8, 0, 0.5, 0.9); sobre('prop_vaso', 0.3, 0, 0.45, 0.9); sobre('prop_cesto', 1.0, 0.1, 0.45, 0.9); }
    sobre('prop_sacos', -2.4, 0.5, 0.7); sobre('prop_vaso', 2.3, 0.9, 0.7); if (i % 2) sobre('prop_caja', 2.3, -0.6, 0.6); else sobre('prop_cajas', -2.5, -0.9, 0.55);
    const po = [[-1.55, -0.8], [1.55, -0.8], [-1.55, 0.8], [1.55, 0.8]].map(([a, b]) => ({ x: x + a * c + b * s, z: z - a * s + b * c, y: y0 })); postes.push(...po);
    toldos.push({ x, z, yaw, y: y0, col: [0xb9824a, 0x9c2f26, 0x3c5a86, 0xc9a24a, 0x7d8a45, 0xa9553a][i % 6] });
  }
  PUESTOS.forEach(([dx, dz], i) => puesto(A.x + dx, A.z + dz, Math.atan2(-dx, -dz) + Math.PI / 2, Hag, i));
  poner('prop_pozo', A.x + 0.5, A.z + 0.5, 0.4, 0.6, 0, Hag); obst.push({ x: A.x + 0.5, z: A.z + 0.5, r: 1.6 });
  poner('prop_carreta', A.x - 9.5, A.z + 6.2, 0.7, 0.6, 0, H(A.x - 9.5, A.z + 6.2)); poner('prop_sacos', A.x - 8.3, A.z + 7.1, 1.2, 0.7); poner('prop_carreta', A.x + 3.6, A.z + 8.6, -0.5, 0.58);
  poner('prop_carreta', LUG.puerta.x + 2.2, LUG.puerta.z - 0.6, 0.4, 0.58); poner('prop_sacos', LUG.puerta.x + 1.0, LUG.puerta.z - 2.0, 2.0, 0.7); obst.push({ x: LUG.puerta.x + 2.2, z: LUG.puerta.z - 0.6, r: 1.4 });   // PN7b: el carro del campesino a la puerta
  poner('prop_pozo', LUG.nobles.x + 1, LUG.nobles.z + 6.5, 0.7, 0.6); obst.push({ x: LUG.nobles.x + 1, z: LUG.nobles.z + 6.5, r: 1.6 });
  for (const [dx, dz] of [[-9, -3], [10, 4], [-8, 7], [11, -8]]) poner('cipres', LUG.nobles.x + dx, LUG.nobles.z + dz, azar() * 6, 0.62 + azar() * 0.15);
  for (const [dx, dz] of [[-3.2, -3], [3.4, -3.2]]) poner('cipres', LUG.puerta.x + dx, LUG.puerta.z + dz, 0, 0.8);
  poner('prop_mesa', LUG.consejo.x, LUG.consejo.z + 4.5, 0.2, 0.56); poner('prop_mesa', LUG.consejo.x + 2.8, LUG.consejo.z + 5.2, -0.3, 0.56);

  /* asamblea: explanada de tierra en la ladera y una tribuna de piedra (una caja con escalón, hecha por código) */
  { const As = LUG.asamblea, y0 = H(As.x, As.z), pt = T.paving.clone(); pt.needsUpdate = true; pt.repeat.set(2, 1);
    const piedra = new THREE.MeshLambertMaterial({ map: pt, color: 0xd8ccb2 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.5, 2.6), piedra); base.position.set(As.x, y0 + 0.75, As.z - 3.5);
    const escalon = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.75, 1.1), piedra); escalon.position.set(As.x, y0 + 0.375, As.z - 1.65);
    for (const m of [base, escalon]) { m.castShadow = m.receiveShadow = true; scene.add(m); }
    obst.push({ x: As.x, z: As.z - 3.5, r: 2.9 }); }

  /* ---------------- el puerto ----------------
     594: la playa del Falero, con un muelle de madera, mercantes atracados y varados, un astillero de playa y un mercadillo.
     480: el Pireo de Temístocles (licencia de juego: aquí, en la misma bahía), con espigón de piedra, trirremes y gradas. */
  const MUELLES = [{ x0: -3, z0: 25.5, x1: -3, z1: 53, w: 3.2, y: 1.0, piedra: false }];
  MUELLES.push({ x0: 10, z0: 25.5, x1: 10, z1: 42, w: 2.6, y: 0.95, piedra: false });
  const enMuelle = (x, z) => { for (const m of MUELLES) if (distSeg(x, z, [m.x0, m.z0], [m.x1, m.z1]) < m.w / 2 - 0.25) return m; return null; };
  const Hp = (x, z) => { const m = enMuelle(x, z); return m ? Math.max(m.y, H(x, z)) : H(x, z); };
  const maderaT = tex('props_wood_a.webp'); maderaT.repeat.set(1, 1);
  for (const m of MUELLES) {
    const L = Math.hypot(m.x1 - m.x0, m.z1 - m.z0), yaw = Math.atan2(m.x1 - m.x0, m.z1 - m.z0), cx = (m.x0 + m.x1) / 2, cz = (m.z0 + m.z1) / 2;
    if (m.piedra) {
      const pt = T.paving.clone(); pt.needsUpdate = true; pt.repeat.set(m.w / 2.4, L / 2.4);
      const lado = new THREE.MeshLambertMaterial({ color: 0x9a8f7c, map: T.paving });
      const caja = new THREE.Mesh(new THREE.BoxGeometry(m.w, m.y + 6, L), [lado, lado, new THREE.MeshLambertMaterial({ map: pt, color: 0xe8dcc4 }), lado, lado, lado]);
      caja.position.set(cx, (m.y - 6) / 2, cz); caja.rotation.y = yaw; caja.castShadow = caja.receiveShadow = true; scene.add(caja);
      for (let k = 0; k < L; k += 4.5) { const x = m.x0 + (m.x1 - m.x0) * k / L, z = m.z0 + (m.z1 - m.z0) * k / L, ox = Math.cos(yaw) * (m.w / 2 - 0.4), oz = -Math.sin(yaw) * (m.w / 2 - 0.4);
        for (const sg of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.6, 8), new THREE.MeshLambertMaterial({ color: 0x8a8070 })); b.position.set(x + ox * sg, m.y + 0.3, z + oz * sg); b.castShadow = true; scene.add(b); } }
    } else {
      const mt = maderaT.clone(); mt.needsUpdate = true; mt.repeat.set(m.w / 1.6, L / 1.6);
      const tabla = new THREE.Mesh(new THREE.BoxGeometry(m.w, 0.22, L), new THREE.MeshLambertMaterial({ map: mt, color: 0xc9b08a }));
      tabla.position.set(cx, m.y - 0.11, cz); tabla.rotation.y = yaw; tabla.castShadow = tabla.receiveShadow = true; scene.add(tabla);
      const n = Math.floor(L / 2.6), pil = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14, 0.17, 1, 7), new THREE.MeshLambertMaterial({ color: 0x5a3e24 }), (n + 1) * 2);
      let i = 0; for (let k = 0; k <= n; k++) for (const sg of [-1, 1]) { const t = k / n, x = m.x0 + (m.x1 - m.x0) * t + Math.cos(yaw) * sg * (m.w / 2 - 0.1), z = m.z0 + (m.z1 - m.z0) * t - Math.sin(yaw) * sg * (m.w / 2 - 0.1), y0 = Math.min(H(x, z), -0.2) - 1, y1 = m.y + (k % 2 ? 0.05 : 0.45);
        pil.setMatrixAt(i++, new THREE.Matrix4().compose(new THREE.Vector3(x, (y0 + y1) / 2, z), new THREE.Quaternion(), new THREE.Vector3(1, y1 - y0, 1))); }
      pil.castShadow = true; scene.add(pil);
    }
  }
  const cargaL = {}, plataL = {};   /* carga del muelle (se vacía con plata < 0) y más género (plata alta) */
  const sobreMuelle = (clave, x, z, yaw, k, dest) => poner(clave, x, z, yaw, k, 0, Hp(x, z), dest);
  /* mercantes: uno atracado a cada lado del muelle grande y uno varado en la arena */
  const BARCOS = [   // m: en el muelle · a: varado en la arena (invierno, el puerto cierra). Se crean al cargar los modelos.
    { m: { x: -8.3, z: 44, yaw: Math.PI + 0.03, k: 0.4, y: -0.4 }, a: { x: 18.5, z: 26.8, yaw: 0.3, k: 0.4 } },
    { m: { x: -19, z: 29.6, yaw: Math.PI / 2 + 0.14, k: 0.38, y: 0.78 }, a: { x: -15.5, z: 25.2, yaw: Math.PI / 2 + 0.1, k: 0.38 } },
    { m: { x: 15.5, z: 37.5, yaw: 0.08, k: 0.36, y: -0.35 }, a: { x: 25, z: 25.8, yaw: -0.2, k: 0.36 } },
    { ex: 1, m: { x: 8, z: 46, yaw: 0.05, k: 0.34, y: -0.4 }, a: { x: 10.5, z: 26.2, yaw: 0.15, k: 0.34 } },   // los que llegan con las naves: uno más cada 25
    { ex: 2, m: { x: -20.5, z: 41, yaw: Math.PI / 2 + 0.1, k: 0.34, y: -0.2 }, a: { x: -20.5, z: 27, yaw: Math.PI / 2, k: 0.34 } },
    { ex: 3, m: { x: 22, z: 44, yaw: -0.05, k: 0.34, y: -0.4 }, a: { x: 30, z: 26.5, yaw: -0.3, k: 0.34 } },
  ];
  /* carga en el muelle: ánforas, sacos y cajas */
  for (const [x, z, c, k] of [[-3.9, 30, 'prop_vaso', 0.62], [-2.3, 30.6, 'prop_vaso', 0.62], [-3.7, 31.6, 'prop_vaso', 0.6], [-2.4, 33.6, 'prop_sacos', 0.68], [-3.8, 39, 'prop_cajas', 0.55], [-2.2, 46.5, 'prop_vaso', 0.6], [-3.9, 47.4, 'prop_vaso', 0.6], [-2.6, 48.6, 'prop_sacos', 0.65]]) sobreMuelle(c, x, z, azar() * 6, k, cargaL);
  for (const [x, z, c, k] of [[-3.4, 36.5, 'prop_cajas', 0.6], [-2.1, 37.6, 'prop_vaso', 0.62], [-3.9, 43.3, 'prop_sacos', 0.68], [-2.3, 42.2, 'prop_cajas', 0.55], [-3.1, 45.2, 'prop_vaso', 0.6], [-2.2, 34.8, 'prop_vaso', 0.6]]) sobreMuelle(c, x, z, azar() * 6, k, plataL);
  for (const [dx, dz, c] of [[-6, -3.4, 'prop_cesto'], [-4.5, -3.0, 'prop_vaso'], [-3.6, -3.9, 'prop_sacos'], [3, -3.5, 'prop_cajas'], [4.4, -3.6, 'prop_sacos'], [5.2, -2.7, 'prop_vaso']]) poner(c, LUG.puerto.x + dx, LUG.puerto.z + dz + 2.5, azar() * 6, 0.7, 0, null, cargaL);
  /* mercadillo del puerto: pescado, grano y vino */
  [[5.5, 21.5, 0.15], [12.5, 21, -0.1], [-10, 22, 0.2]].forEach(([x, z, yaw], i) => { puesto(x, z, yaw, H(x, z), i + 2); });
  /* astillero de playa: el taller y un casco en grada sobre maderos */
  poner('aserradero', -33, 15.5, 0.5, 0.45, 0.1);
  poner('barco', -28, 25.5, Math.PI / 2 + 0.3, 0.33, 1.3, H(-28, 25.5));   // casco en grada del astillero
  for (const [x, z] of [[-23, 21.5], [-24.5, 20.6], [-31.5, 30.5]]) poner('prop_cajas', x, z, azar() * 6, 0.6);

  /* árboles */
  for (let i = 0, n = 0; n < 26 && i < 400; i++) { const x = LUG.santuario.x + (azar() - 0.5) * 70, z = -80 + azar() * 40; if (H(x, z) < 8 || !libre(x, z, 3, 2)) continue; poner('cipres', x, z, azar() * 6, 0.55 + azar() * 0.3); n++; }
  function huerto(x0, x1, z0, z1, paso) {
    for (let z = z0; z <= z1; z += paso) for (let x = x0 + ((z - z0) / paso % 2) * paso * 0.5; x <= x1; x += paso) {
      const xx = x + (azar() - 0.5) * 1.1, zz = z + (azar() - 0.5) * 1.1; if (H(xx, zz) < 1.6 || pend(xx, zz) > 0.5 || !libre(xx, zz, 2.6, 3.4)) continue; poner('olivo', xx, zz, azar() * 6.3, 0.36 + azar() * 0.1);
    }
  }
  huerto(-52, -14, -4, 6, 6.3); huerto(-50, -34, 6, 10, 6.3); huerto(18, 46, -20, -9, 6.4); huerto(20, 46, 24, 30, 6.3); huerto(-48, -18, 22, 27, 6.2); huerto(-40, -16, -34, -22, 7); huerto(34, 52, -4, 4, 6.5);
  for (let i = 0, n = 0; n < 150 && i < 3000; i++) {
    const x = -135 + azar() * 270, z = -150 + azar() * 130, h = H(x, z); if (h < 9 || pend(x, z) > 0.8 || Math.hypot(x - LUG.santuario.x, z - LUG.santuario.z) < 21 || !libre(x, z, 2, 3)) continue;
    poner(azar() < 0.18 ? 'cipres' : 'pino', x, z, azar() * 6.3, 0.5 + azar() * 0.28); n++;
  }
  for (let i = 0, n = 0; n < 40 && i < 800; i++) { const x = -90 + azar() * 180, z = -20 + azar() * 40, h = H(x, z); if (h < 1.5 || !libre(x, z, 4, 4)) continue; poner(azar() < 0.4 ? 'cipres' : 'olivo', x, z, azar() * 6, 0.4 + azar() * 0.2); n++; }

  /* ---------------- humo, toldos, postes y sombras de contacto ---------------- */
  function lonaTex(hex) { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'); const col = new THREE.Color(hex); g.fillStyle = '#f0e6cc'; g.fillRect(0, 0, 128, 64);
    g.fillStyle = '#' + col.getHexString(); for (let i = 0; i < 128; i += 16) g.fillRect(i, 0, 8, 64); g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 64; i += 3) g.fillRect(0, i, 128, 1);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
  const lona = new THREE.PlaneGeometry(3.7, 2.7);
  const vTol = new THREE.Vector3();   // PN12b: para ocultar toldos en los planos fijos
  const toldoMallas = [];   // PN7b: la cámara al hombro tampoco se mete bajo un toldo
  for (const t of toldos) {
    const m = new THREE.Mesh(lona, new THREE.MeshLambertMaterial({ map: lonaTex(t.col), side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true;
    m.position.set(t.x, t.y + 2.35, t.z); m.rotation.order = 'YXZ'; m.rotation.y = t.yaw; m.rotation.x = -Math.PI / 2 + 0.25; m.rotateY(Math.PI); scene.add(m); toldoMallas.push(m);
  }
  const poste = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.06, 1, 6), new THREE.MeshLambertMaterial({ color: 0x6a4a2c }), postes.length); poste.castShadow = true;
  postes.forEach((p, i) => { poste.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(p.x, p.y + 1.15, p.z), new THREE.Quaternion(), new THREE.Vector3(1, 2.3, 1))); }); scene.add(poste);

  function discoTex(rgb, a) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.55, `rgba(${rgb},${a * 0.5})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
  /* PN10 (fallo 2): el humo era una mancha gris de núcleo lleno. Ahora es una bocanada blanca de borde muy suave (varios lóbulos, sin
     núcleo duro); el color lo pone cada partícula: gris tibio al nacer, casi blanco arriba */
  const humoTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    for (const [x, y, r, a] of [[32, 34, 22, 0.6], [24, 30, 13, 0.42], [41, 28, 12, 0.4], [30, 42, 11, 0.32], [38, 38, 10, 0.3]]) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(0.5, `rgba(255,255,255,${a * 0.55})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
    return new THREE.CanvasTexture(c); })(); humoTex.colorSpace = THREE.SRGBColorSpace;
  const humoBajo = new THREE.Color(0x6b645c), humoAlto = new THREE.Color(0xcfcac3);
  const humos = [];
  const cercanas = casasPos.map((c) => ({ c, d: Math.hypot(c.x - 4, c.z - 6) })).filter((o) => o.d > 12).sort((a, b) => a.d - b.d).slice(0, 4);
  const nm = new THREE.Vector3();
  cercanas.push({ c: { x: A.x - 9.2, z: A.z + 0.4, y: Hag - 2.0, k: 1 } }, { c: { x: A.x + 7.5, z: A.z - 6.5, y: Hag - 2.0, k: 1 } }, { c: { x: A.x - 2.5, z: A.z + 9.5, y: Hag - 2.0, k: 1 } }, { c: { x: 3.4, z: -8.3, y: H(4, -8) - 3.1, k: 1 }, ancho: 1.1 });   /* PN7d: el fogón del primer paso: su columna sube en el centro-fondo del cuadro, detrás de los puestos (de pie y tumbado) */   // PN7c: tres fogones en el ágora; el humo nace por encima de las cabezas (no tapa caras)   // PN7b: el fogón de un puesto del ágora: humo a la vista desde la puerta de tu casa (E3)
  /* PN10: cada hogar suelta 20 bocanadas pequeñas que suben (≈ 11 m en 8 s), se abren (0,5 → 3 m), se aclaran y se desvanecen; el viento las tuerce */
  const N_HUMO = 20;
  for (const o of cercanas) for (let i = 0; i < N_HUMO; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: humoTex, transparent: true, depthWrite: false, opacity: 0, fog: false })); sp.renderOrder = 5; sp.material.rotation = i * 2.4; scene.add(sp); humos.push({ sp, x: o.c.x + 0.6, z: o.c.z - 0.3, y: o.c.y + 3.6 * o.c.k, t: i / N_HUMO * 8, vida: 8, k: o.ancho || 1, j: Math.sin(i * 12.9898 + o.c.x) * 0.5, g: (i * 0.37) % 1 }); }
  function actualizarHumo(t, dt) { for (const h of humos) { if (h.off) { h.sp.material.opacity = 0; continue; } h.t += dt; if (h.t > h.vida) h.t -= h.vida; const u = h.t / h.vida, ab = Math.pow(u, 0.7);
    h.sp.position.set(h.x + u * u * 4.5 + Math.sin(u * 4 + h.x + h.j * 3) * 0.35 * u + h.j * 0.25 * u, h.y + u * 11, h.z - u * 1.4 + h.j * 0.3 * u); h.sp.scale.setScalar((0.5 + ab * 2.6 + h.g * 0.4) * h.k); h.sp.material.rotation += dt * 0.15 * (h.j > 0 ? 1 : -1);
    h.sp.material.color.copy(humoBajo).lerp(humoAlto, Math.min(1, u * 1.6)); h.sp.material.opacity = 0.9 * Math.min(1, u / 0.06) * Math.pow(1 - u, 1.1); } }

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

  /* ---------------- personas con animación horneada ---------------- */
  const grupos = new Map();
  function grupo(clave, color, cap) {
    const id = clave + color; if (grupos.has(id)) return grupos.get(id); const u = UN.getUnit(clave); if (!u) return null;
    const g = UN.instancedGeometry(u, cap), m = new THREE.InstancedMesh(g, UN.unitMaterialReal(u, color), cap); m.frustumCulled = false; m.count = 0; m.receiveShadow = false; scene.add(m);
    const e = { u, m, a: g.attributes.aFrame.array, cap, n: 0 }; grupos.set(id, e); return e;
  }
  const sombraTex = discoTex('20,14,6', 0.55); const sombraMat = new THREE.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const gente = [];
  function persona(clave, color, x, z, k, nombre) {
    if (clave.startsWith('glb:')) { const o = glbs[clave.slice(4)].clone(true); o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; } }); scene.add(o);
      o.rotation.order = 'YXZ'; const p = { obj: o, x, z, yaw: Math.PI, k, vel: 0, objetivo: null, ruta: [], espera: 1, fase: azar() * 3, nombre, sombra: new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), sombraMat), anda: false }; p.sombra.scale.setScalar(k * 3.4); p.sombra.renderOrder = 2; scene.add(p.sombra); gente.push(p); return p; }
    const g = grupo(clave, color, 12); if (!g) return null;
    const p = { g, i: g.n++, x, z, yaw: Math.PI, k, vel: 0, objetivo: null, ruta: [], espera: 1 + azar() * 4, fase: azar() * 3, nombre, sombra: new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), sombraMat), anda: false };
    p.sombra.scale.setScalar(k * 3.4); p.sombra.renderOrder = 2; scene.add(p.sombra); gente.push(p); return p;
  }
  const dm = new THREE.Matrix4(), dq = new THREE.Quaternion(), dv = new THREE.Vector3(), dsc = new THREE.Vector3(), ejeY = new THREE.Vector3(0, 1, 0);
  const eul = new THREE.Euler(0, 0, 0, 'YXZ');
  /* gestos procedurales (los modelos son rígidos): hablando se inclina y balancea; «asiente» cabecea; «brazos» se agita */
  function gesto(p, t) {
    let tilt = 0, roll = 0, dy = 0; if (p.inclina) tilt += p.inclina;   // PN10c: campesinos inclinados sobre las piedras
    if (estado.hablando === p) { const s = Math.sin(t * 5.3 + p.fase); tilt = 0.07 + 0.05 * s; roll = 0.06 * Math.sin(t * 2.9); dy = 0.02 * Math.abs(s); }
    const g = p.gest; if (g) { const u = (t - g.t0) / g.dur; if (u >= 1) p.gest = null; else if (g.tipo === 'asiente') tilt += 0.4 * Math.sin(u * Math.PI * 2.5) * (1 - u * 0.5); else { roll += 0.26 * Math.sin(u * Math.PI * 4) * (1 - u); tilt += 0.1 * Math.sin(u * Math.PI); dy += 0.12 * Math.sin(u * Math.PI); } }
    return [tilt, roll, dy];
  }
  function pintarGente(t) {
    for (const p of gente) {
      const [tl, rl, gy] = gesto(p, t);
      if (p.obj) { p.obj.visible = p.sombra.visible = !p.oculta; if (p.oculta) continue; const y = Hp(p.x, p.z) + (p.dy || 0), b = p.anda ? Math.abs(Math.sin(t * 6.2)) * 0.03 : 0; p.obj.position.set(p.x, y + b + gy, p.z); p.obj.rotation.set(tl + (p.encorva || 0), p.yaw, rl + (p.anda ? Math.sin(t * 6.2) * 0.05 : 0)); p.obj.scale.setScalar(p.k); p.sombra.position.set(p.x, y + 0.07, p.z); if (p === solon && edadVis.u) edadVis.u.y.value = p.obj.position.y + edadVis.yRel * p.k; continue; }
      eul.set(tl, p.yaw, rl); dq.setFromEuler(eul); dsc.setScalar(p.oculta ? 0.0001 : p.k); p.sombra.visible = !p.oculta; const y = Hp(p.x, p.z);
      dm.compose(dv.set(p.x, y + 0.04 + gy, p.z), dq, dsc); p.g.m.setMatrixAt(p.i, dm);
      p.g.a[p.i] = UN.frameOf(p.anda ? p.g.u.clips.walk : p.g.u.clips.idle, (p.anda ? t * (0.55 + p.vel * 0.42) : t) + p.fase);
      p.sombra.position.set(p.x, y + 0.07, p.z);
    }
    for (const g of grupos.values()) { g.m.count = g.n; g.m.instanceMatrix.needsUpdate = true; g.m.geometry.attributes.aFrame.needsUpdate = true; }
  }
  function empujar(p) {                                                    // no atravesar casas ni mesas, ni entrar al mar
    for (const o of obst) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), r = o.r + 0.4; if (d < r && d > 0.001) { p.x = o.x + dx / d * r; p.z = o.z + dz / d * r; } }
  }
  /* PN7e: rodea los obstáculos (tangente hacia el lado del destino) y, si en ~1 s no avanza 0,3 m, se rinde: p.atasco = true y devuelve true (como si hubiera llegado) */
  function andarHacia(p, tx, tz, dt, v) {
    const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz); p.atasco = false; if (d < 0.15) { p.atK = null; return true; }
    const k = tx.toFixed(2) + ',' + tz.toFixed(2); if (p.atK !== k) { p.atK = k; p.atD = d; p.atT = 0; }
    else if (d < p.atD - 0.3) { p.atD = d; p.atT = 0; } else if ((p.atT += dt) > 1) { p.atK = null; p.atasco = true; return true; }
    const paso = Math.min(d, v * dt); let ux = dx / d, uz = dz / d;
    for (const o of obst) {
      const ox = p.x + ux * paso - o.x, oz = p.z + uz * paso - o.z, r = o.r + 0.5, od = Math.hypot(ox, oz);
      if (od < r && od > 0.001) { let tx2 = -oz / od, tz2 = ox / od; if (tx2 * ux + tz2 * uz < 0) { tx2 = -tx2; tz2 = -tz2; } const m = Math.hypot(tx2 + ox / od * 0.15, tz2 + oz / od * 0.15); ux = (tx2 + ox / od * 0.15) / m; uz = (tz2 + oz / od * 0.15) / m; break; }
    }
    const a = Math.atan2(ux, uz); let da = a - p.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); p.yaw += da * Math.min(1, dt * 9);
    const px0 = p.x, pz0 = p.z; p.x += ux * paso; p.z += uz * paso; empujar(p);
    if (Hp(p.x, p.z) < 0.5) { p.x = px0; p.z = pz0; return true; } p.vel = v; return false;
  }
  /* los vecinos pasean por los caminos */
  const DESTINOS = ['agora', 'agora', 'puerto', 'nobles', 'asamblea', 'consejo', 'puerta', 'casa'].map((k) => nodoCerca(LUG[k].x, LUG[k].z));
  function pasear(p, dt) {
    if (!p.objetivo && !p.ruta.length) { p.espera -= dt; p.anda = false; if (p.espera > 0) return; const d = DESTINOS[Math.floor(azar() * DESTINOS.length)]; p.ruta = ruta(nodoCerca(p.x, p.z), d).map((n) => [n[0] + (azar() - 0.5) * 1.6, n[1] + (azar() - 0.5) * 1.6]); p.espera = 3 + azar() * 7; }
    const w = p.ruta[0]; if (!w) { p.anda = false; return; } p.anda = true; if (andarHacia(p, w[0], w[1], dt, 1.5)) p.ruta.shift();
    const ax = LUG.asamblea.x, az = LUG.asamblea.z - 0.4, dx = p.x - ax, dz = p.z - az, d = Math.hypot(dx, dz);   // PN7g: quien pasea no pisa el aro del heraldo
    if (d < 2.4 && d > 0.01) { p.x = ax + dx * 2.4 / d; p.z = az + dz * 2.4 / d; }
  }

  /* ---------------- los protagonistas ---------------- */
  let solon, megacles, sacerdote, capitan; const vecinosNP = [], corrillo = []; const MODS = { solon: 'plebeyo', meg: 'censor', a: 'esclavo', b: 'liberto', c: 'artesana', cons: 'censor', merc: 'cuestor', esp: 'dama' };
  const MEG = { x: -29.8, z: -19.2 };   // PN7: ante las casas nobles, en sitio despejado (antes pegado a una pared, PN6-9)
  /* PN7: Solón empieza en el umbral de su casa; Timón le espera cerca, junto a su piedra de deuda (horos) */
  const TIMON = { x: 11.6, z: -0.4 }, UMBRAL = { x: 17.6, z: 0.2, yaw: -0.8 }, ARRANQUE = { x: 16.8, z: 3.6 }, aTimon = (x, z) => Math.atan2(TIMON.x - x, TIMON.z - z);   // UMBRAL.yaw: de espaldas a su puerta. PN7d: tras presentarse, Solón da unos pasos hasta ARRANQUE, fuera del alero: desde allí la cámara al hombro no tiene su casa pegada al lado (tumbado)
  const aro = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.2, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffcf3a, transparent: true, opacity: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  const aro2 = new THREE.Mesh(new THREE.RingGeometry(1.45, 1.55, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe69a, transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  aro.renderOrder = aro2.renderOrder = 4; scene.add(aro, aro2);
  /* aro dorado bajo cada interlocutor que te espera (resuelve una amenaza o una crisis) */
  const arosEsp = {}; let esperanIds = []; const aroGeo = new THREE.RingGeometry(0.9, 1.2, 48).rotateX(-Math.PI / 2);
  function aroDe(p) { return arosEsp[p.voz] ||= (() => { const m = new THREE.Mesh(aroGeo, new THREE.MeshBasicMaterial({ color: 0xffcf3a, transparent: true, opacity: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.renderOrder = 4; m.visible = false; scene.add(m); return m; })(); }
  const aroSuelo = new THREE.Mesh(aroGeo, new THREE.MeshBasicMaterial({ color: 0xffcf3a, transparent: true, opacity: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); aroSuelo.renderOrder = 4; aroSuelo.visible = false; scene.add(aroSuelo);
  const marcaDestino = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); marcaDestino.renderOrder = 4; scene.add(marcaDestino);
  /* PN7f: marca a los pies de la persona elegida y otra sobre su cabeza (de cara a la cámara) mientras Solón va hacia ella.
     PN8: azul y de puntos (un aro fino y 12 puntos), para no confundirla con el aro dorado lleno de la guía y de quien espera */
  const AZUL_SEL = 0x3fa9ff, matSel = new THREE.MeshBasicMaterial({ color: AZUL_SEL, transparent: true, opacity: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const aroSel = new THREE.Group(); aroSel.add(new THREE.Mesh(new THREE.RingGeometry(0.66, 0.71, 48).rotateX(-Math.PI / 2), matSel));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, pt = new THREE.Mesh(new THREE.CircleGeometry(0.09, 12).rotateX(-Math.PI / 2), matSel); pt.position.set(Math.sin(a) * 0.86, 0, Math.cos(a) * 0.86); aroSel.add(pt); }
  aroSel.traverse((o) => { o.renderOrder = 5; }); aroSel.visible = false;
  const aroCab = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.27, 32), new THREE.MeshBasicMaterial({ color: AZUL_SEL, transparent: true, opacity: 0.95, depthWrite: false, depthTest: false })); aroCab.renderOrder = 6; aroCab.visible = false; scene.add(aroSel, aroCab);

  /* ---------------- cámara, mando, diálogo ---------------- */
  let LINEA = 'Primavera · 594 a.C. · Solón, 44 años';
  const cam = { az: 0, el: 0.3, d: 5.4, tx: 0, ty: 0, tz: 0, voy: 0, mapa: false, mapaT: 0, hombro: 0.75 };   // PN7: cámara al hombro (antes 8,2 m y más alta)
  const estado = { congelado: false, hablando: null, destino: null, queHablar: null, t: 0, fotos: 0 };
  const NP = [[LUG.agora.x - 7.9, LUG.agora.z - 0.8, 'ciudadana', '#e8d9b0'], [LUG.agora.x - 6.2, LUG.agora.z - 6.3, 'ciudadana', '#a4442a'], [LUG.agora.x + 2.5, LUG.agora.z - 3.5, 'ciudadana', '#f0ead8'],
    [LUG.puerto.x - 3, LUG.puerto.z - 5, 'ciudadana', '#4a6aa0'], [-12, 4, 'ciudadana', '#c9a24a'], [9, 3.5, 'ciudadana', '#7d8a45'], [-8, -16, 'ciudadana', '#b9824a'], [22, 5, 'ciudadana', '#ece2c6']];
  function crear() {
    solon = persona('glb:' + MODS.solon, '', UMBRAL.x, UMBRAL.z, 1.0, 'Solón'); solon.yaw = UMBRAL.yaw;
    megacles = persona('glb:' + MODS.meg, '', MEG.x, MEG.z, 1.0, 'Megacles'); megacles.yaw = 0.2; megacles.estatico = true; megacles.voz = 'nobles';
    sacerdote = persona('sacerdote', '#f2ecd6', LUG.santuario.x + 5, LUG.santuario.z + 8, 0.46, 'Sacerdote'); sacerdote.estatico = true; sacerdote.yaw = -0.4; sacerdote.voz = 'santuario';
    /* gente del puerto: estibadores en el muelle, mujeres en el mercadillo, un capitán junto a tu barco */
    for (const [x, z, c, col, est] of [[-3.2, 35, 'ciudadana', '#c9a24a', 1], [-2.6, 43, 'ciudadana', '#4a6aa0', 0], [6, 24, 'ciudadana', '#a4442a', 1], [12, 23.6, 'ciudadana', '#ece2c6', 1], [-10.5, 24, 'ciudadana', '#7d8a45', 1], [-26, 20, 'ciudadana', '#b9824a', 1], [2, 28, 'ciudadana', '#e8d9b0', 0]]) {
      const p = persona(c, col, x, z, 0.45, 'Vecina'); if (!p) continue; if (est) { p.estatico = true; p.yaw = azar() * 6; } }
    for (const [id, x, z, yaw] of [['esclavo', -2.2, 31.5, 2.2], ['liberto', -3.9, 41, 0.6], ['esclavo', -24.5, 23, 1.2], ['artesana', 4.6, 23, 2.8]]) { const p = persona('glb:' + id, '', x, z, 0.98, 'Vecino'); p.estatico = true; p.yaw = yaw; }
    capitan = persona('glb:liberto', '', -2.5, 40.5, 1.0, 'Capitán'); capitan.estatico = true; capitan.yaw = -1.6; capitan.voz = 'puerto';
    /* asamblea: la tribuna con su orador y el pueblo de pie delante, mirando hacia ella */
    const As = LUG.asamblea, colsA = ['#e8d9b0', '#a4442a', '#f0ead8', '#4a6aa0', '#c9a24a', '#7d8a45', '#b9824a', '#ece2c6', '#e8d9b0', '#a4442a'];
    for (let i = 0; i < 10; i++) { const th = (i / 9 - 0.5) * 2.5 + (azar() - 0.5) * 0.35, r = 5 + azar() * 4.2, x = As.x + Math.sin(th) * r, z = As.z - 3.5 + Math.cos(th) * r;   // semicírculo irregular ante la tribuna
      const p = persona('ciudadana', colsA[i], x, z, 0.45, 'Ciudadano'); if (p) { p.estatico = true; p.yaw = Math.atan2(As.x - x, As.z - 3.5 - z) + (i % 4 === 1 ? 1.1 : (azar() - 0.5) * 0.7); } }
    const orador = persona('glb:liberto', '', As.x, As.z - 3.5, 0.98, 'Heraldo');   // PN7g: un solo nombre de cara al jugador, «el heraldo»
 orador.estatico = true; orador.dy = 1.5; orador.yaw = 0; orador.voz = 'asamblea';
    { const ax = As.x, az = As.z - 0.4; for (const p of gente) if (p.nombre === 'Ciudadano') { const dx = p.x - ax, dz = p.z - az, d = Math.hypot(dx, dz); if (d < 2.8) { const k = d > 0.01 ? 2.8 / d : 1; p.x = ax + (d > 0.01 ? dx * k : 2.8); p.z = az + (d > 0.01 ? dz * k : 0); } } }   // PN7g: nadie del pueblo dentro del aro del heraldo (3,1 m delante de él)
    /* el resto de interlocutores: un consejero ante su mesa, un mercader en el ágora, tu esposa en casa y un campesino a la puerta */
    for (const [clave, voz, x, z, yaw, nom] of [['cons', 'consejo', LUG.consejo.x - 2.2, LUG.consejo.z + 8.8, 2.9, 'Consejero'], ['merc', 'agora', LUG.agora.x + 5.6, LUG.agora.z - 0.6, 1.9, 'Mercader'],
      ['esp', 'casa', 19.8, -2.8, -1.9, 'Esposa'], ['a', 'puerta', TIMON.x, TIMON.z, 1.0, 'Timón']]) {
      const p = persona('glb:' + MODS[clave], '', x, z, 0.98, nom); p.estatico = true; p.yaw = yaw; p.voz = voz; }
    /* PN7b: Timón está ahora junto a tu casa; a la puerta de la ciudad llega un campesino con su carro (el rótulo «Puerta» vuelve a llevar a alguien) */
    { const p = persona('glb:' + MODS.a, '', LUG.puerta.x - 0.6, LUG.puerta.z + 0.8, 0.98, 'Campesino'); if (p) { p.estatico = true; p.yaw = 0.15; } }
    /* PN10c (E10 · CA16): campesinos junto a las piedras de deuda (solo mientras se arrancan) y deudores rescatados en el muelle (la estación de la ley) */
    /* PN10c: hombres del campo (los modelos de esclavo y liberto), de cara a la piedra, a 1,05 m: inclinados, con los dos brazos del modelo
       girados en el hombro hacia delante y las manos en el canto; los pies no se mueven */
    [2, 6, 5].forEach((hi, j) => { const b = horoiBase[hi]; if (!b) return; const c = CAMPOS[0], dx = c.x - b.p.x, dz = c.z - b.p.z, dl = Math.hypot(dx, dz) || 1, x = b.p.x + dx / dl * 1.05, z = b.p.z + dz / dl * 1.05;
      const p = persona('glb:' + (j === 1 ? MODS.b : MODS.a), '', x, z, 0.98, 'Campesino'); if (!p) return; p.estatico = true; p.oculta = true; p.inclina = 0.3; p.yaw = Math.atan2(b.p.x - x, b.p.z - z); p.hi = hi; p.x0 = x; p.z0 = z; b.cae = [-dx / dl, -dz / dl];
      let m = null; p.obj.traverse((q) => { if (!m && q.isMesh) m = q; }); p.brazos = [separarBrazo(m, 1, 'x', 1.65), separarBrazo(m, -1, 'x', 1.65)].filter(Boolean); for (const a of p.brazos) pose(a, 1); campesinos.push(p); });
    for (const [x, z, yaw] of [[-3.4, 36.6, Math.PI], [-2.3, 37.9, Math.PI + 0.3], [-3.7, 39.2, Math.PI - 0.2], [-1.9, 42.2, Math.PI + 0.9], [-1.4, 43.4, Math.PI + 1.3]]) {
      const p = persona('ciudadana', '#6b5a48', x, z, 0.45, 'Rescatado'); if (!p) continue; p.estatico = true; p.oculta = true; p.yaw = yaw; p.x0 = x; p.z0 = z; rescatados.push(p); }
    /* corrillo enfadado: cuatro vecinos juntos junto al ágora; solo se ven mientras haya un bando o una revuelta enfadados */
    for (let i = 0; i < 4; i++) { const th = i / 4 * 6.283 + 0.4, x = LUG.agora.x + 2 + Math.sin(th) * 1.1, z = LUG.agora.z + 13 + Math.cos(th) * 1.1; const p = persona('ciudadana', '#8f3a28', x, z, 0.45, 'Vecino enfadado'); if (!p) continue; p.estatico = true; p.oculta = true; p.yaw = Math.atan2(LUG.agora.x + 2 - x, LUG.agora.z + 13 - z); p.sgest = 0.4 * i; corrillo.push(p); }
    NP.forEach(([x, z, c, col], i) => { const p = persona(c, col, x + (azar() - 0.5), z + (azar() - 0.5), 0.43 + azar() * 0.05, 'Vecina'); vecinosNP.push(p); if (i < 3) { p.estatico = true; p.yaw = azar() * 6; } else p.espera = azar() * 3; });
  }

  /* ---------------- PN9 · CA29: el gobernante envejece. Tres etapas: hasta 54, como siempre; de 55, canas (pelo y barba grises);
     de 65, además bastón en la mano, algo encorvado y paso más lento. La edad sale del motor (resumen().edad del gobernante en su año). ---------------- */
  const edadVis = { edad: 40, etapa: 0, u: null, baston: null, yRel: 1.5 };
  const VEL_EDAD = [1, 0.85, 0.58];   // m/s relativos: 3,1 → 2,6 → 1,8
  function prepararEdad() {
    solon.obj.position.set(0, 0, 0); solon.obj.rotation.set(0, 0, 0); solon.obj.scale.setScalar(1); solon.obj.updateMatrixWorld(true);
    const caja = new THREE.Box3().setFromObject(solon.obj, true), alto = caja.max.y - caja.min.y; edadVis.yRel = caja.min.y + alto * 0.835;   // de la barbilla para arriba
    const u = { canas: { value: 0 }, y: { value: 99 } }; edadVis.u = u;
    solon.obj.traverse((m) => { if (!m.isMesh) return; m.material = m.material.clone();
      m.material.onBeforeCompile = (sh) => { sh.uniforms.uCanas = u.canas; sh.uniforms.uCanasY = u.y;
        sh.vertexShader = 'varying float vCanasY;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vCanasY = (modelMatrix * vec4(transformed, 1.0)).y;');
        sh.fragmentShader = 'uniform float uCanas; uniform float uCanasY; varying float vCanasY;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
 { float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)); float zona = smoothstep(uCanasY - 0.03, uCanasY + 0.03, vCanasY);
   float pelo = 1.0 - smoothstep(0.05, 0.11, lum);   /* PN9 (CA5 arreglo): la textura es lineal; con 0,17–0,29 la piel también salía gris */ diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.74, 0.73, 0.70) * (0.78 + lum * 0.6), uCanas * zona * pelo); }`); };
      m.material.customProgramCacheKey = () => 'pc-canas'; });
    /* el bastón: una vara de olivo con el puño doblado, en la mano derecha (el modelo mira a +z: su derecha es -x) */
    const mb = new THREE.MeshLambertMaterial({ color: 0x6e4b2a }), b = new THREE.Group(), largo = alto * 0.56;
    const palo = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, largo, 8), mb); palo.position.y = largo / 2; b.add(palo);
    const puno = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.16, 8), mb); puno.rotation.x = Math.PI / 2; puno.position.set(0, largo, 0.06); b.add(puno);
    b.traverse((o) => { if (o.isMesh) o.castShadow = true; }); b.position.set(caja.min.x * 0 - alto * 0.165, caja.min.y, alto * 0.1); b.rotation.set(-0.08, 0, 0.1); b.visible = false; b.name = 'baston'; solon.obj.add(b); edadVis.baston = b;
    ponEdad(edadVis.edad);
  }
  function ponEdad(edad) {
    edadVis.edad = edad = +edad || 40; edadVis.etapa = edad >= 65 ? 2 : edad >= 55 ? 1 : 0; if (!edadVis.u) return;
    edadVis.u.canas.value = edad >= 45 && !edadVis.etapa ? 0.45 : [0, 0.85, 1][edadVis.etapa];   /* PN12d: de 45 a 54, entrecano (Fócilo a los 46); canoso de 55 */ edadVis.baston.visible = edadVis.etapa === 2; solon.encorva = [0, 0.03, 0.09][edadVis.etapa];
  }

  /* ---------------- PN9 · CA4: lo que la ciudad gana en el salto largo. Casas nuevas en la ladera (el barrio sube hacia la acrópolis) y
     el templo de piedra de Atenea en la acrópolis, desde h. 566, con las Panateneas mayores (Hurwit, The Athenian Acropolis, 1999; dictamen: la fecha, probable) ---------------- */
  const obras = [];
  function prepararObras() {
    let s = 566; const az2 = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }, ok = [];   // azar propio: no cambia el de la ciudad
    for (let i = 0; i < 5000 && ok.length < 9; i++) { const x = -24 + az2() * 48, z = -52 + az2() * 26, h = H(x, z);   /* PN12: más al centro, para que de pie caigan en cuadro con el templo y los olivos */
      if (h < 3 || pend(x, z) > 0.6 || !libre(x, z, 4.2, 5.2) || Math.hypot(x - LUG.santuario.x, z - LUG.santuario.z) < 16 || Math.hypot(x - LUG.nobles.x, z - LUG.nobles.z) < 12 || Math.abs(x) > 42 - (z + 48) * 0.1 || ok.some((q) => Math.hypot(q.x - x, q.z - z) < 7.6)) continue;
      ok.push({ x, z }); }
    ok.sort((a, b) => b.z - a.z).forEach((q, i) => {   // de abajo arriba: crece ladera arriba
      const { x, z } = q, k = 0.92 + az2() * 0.2, gx = H(x - 1, z) - H(x + 1, z), gz = H(x, z - 1) - H(x, z + 1), yaw = Math.atan2(gx * 6, gz * 6 + 1) * 0.7 + FRENTE;
      let ym = 0; for (const [a, b] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]) ym += H(x + a, z + b); ym /= 4;
      const obj = staticMesh(CASAS[(i + 2) % 5]); if (!obj) return; obj.position.set(x, ym + 0.15, z); obj.rotation.y = yaw; obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      obj.visible = false; scene.add(obj); obras.push({ obj, x, z, r: 3.9 * k, k: S * k, desde: -575, tanda: Math.min(2, Math.floor(i / 3)), puesta: false }); });
    { const x = LUG.santuario.x - 13, z = LUG.santuario.z - 2; let ym = 99; for (const [a, b] of [[-5, -3], [5, -3], [-5, 3], [5, 3], [0, 0]]) ym = Math.min(ym, H(x + a, z + b));
      const obj = staticMesh('grie_templo'); if (obj) { obj.position.set(x, ym + 0.05, z); obj.rotation.y = FRENTE; obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); obj.visible = false; scene.add(obj); obras.push({ obj, x, z, r: 6.5, k: 0.5, desde: -566, tanda: 3, puesta: false, templo: true }); } }
    /* PN12 (CA24): olivares nuevos en la ladera baja. La ley de Solón: plantar olivos a nueve pies del lindero (Plutarco, Solón 23) y
       solo el aceite se puede vender fuera (Plutarco, Solón 24). Dictamen: histórico; que se planten aquí y crezcan en 29 años, licencia de juego */
    { let n = 0; for (let i = 0; i < 4000 && n < 12; i++) { const x = -30 + az2() * 56, z = -48 + az2() * 24;
        if (H(x, z) < 1.8 || pend(x, z) > 0.5 || Math.hypot(x - LUG.santuario.x, z - LUG.santuario.z - 14) < 14 || !libre(x, z, 2.4, 2.4) || ok.some((q) => Math.hypot(q.x - x, q.z - z) < 4.6) || obras.some((o) => o.olivo && Math.hypot(o.x - x, o.z - z) < 3.6)) continue;
        const obj = staticMesh('olivo'); if (!obj) break; const k = 0.5 + az2() * 0.12; obj.position.set(x, H(x, z), z); obj.rotation.y = az2() * 6.3; obj.traverse((o) => { if (o.isMesh) o.castShadow = true; }); obj.visible = false; scene.add(obj);
        obras.push({ obj, x, z, r: 1.1, k, desde: -585, tanda: 1, puesta: false, olivo: true }); n++; } }
    obrasPorAnio(ultM ? ultM.anio : -594);
  }
  function obrasPorAnio(anio) { for (const o of obras) { const v = anio >= o.desde; o.obj.visible = v; o.obj.scale.setScalar(o.k); if (v && !o.puesta) { o.puesta = true; obst.push({ x: o.x, z: o.z, r: o.r }); } } }

  const bocadillo = $('bocadillo'), pista = $('pista');
  function decir(html) { bocadillo.innerHTML = html; bocadillo.classList.add('pc-abierto'); }
  let tCierre = 0, dialogo = null, nDlg = 0;
  function cerrarDialogo() { clearTimeout(tCierre); if (dialogo && dialogo.primera && performance.now() - dialogo.t0 > 2500) dichas.add(dialogo.id); dialogo = null; bocadillo.classList.remove('pc-abierto'); estado.hablando = null; cam.voy = 0; }
  const html = (t) => String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const voces = () => globalThis.POLITEIA_VOCES;
  const fria = (M) => !!(M && M.bandos && M.bandos.costa && M.bandos.costa.apoyo < 30);
  /* las respuestas de un lugar son las acciones del motor de ese lugar: crisis primero, como mucho 3 (y «cerrar» en tu casa) */
  function accionesLugar(id) {
    const G = globalThis.POLITEIA_MOTOR, V = voces(); if (!G || !ultM) return [];
    const mapa = (V && V.LUGAR_MOTOR) || {}, todas = G.acciones(ultM).filter((a) => (mapa[a.lugar] || a.lugar) === id);
    const ord = (V && V.LUGARES[id] && V.LUGARES[id].orden) || [], rg = (a) => a.id.startsWith('dil_') ? -2 : a.id.startsWith('atender_') ? -1 : ord.indexOf(a.id) < 0 ? 99 : ord.indexOf(a.id);   // PN10b (CA14): las salidas de un dilema abierto van primero
    const cerrar = todas.find((a) => a.id === 'cerrar'), resto = todas.filter((a) => a.id !== 'cerrar').sort((a, b) => rg(a) - rg(b)).slice(0, todas.some((a) => a.id.startsWith('dil_')) ? 4 : 3);
    if (cerrar && id === 'casa') resto.push(cerrar); return resto.filter((a) => !hechaYa(id, a.id));
  }
  /* PN9 (examen): lo ya hecho en esta estación con un interlocutor no se le vuelve a ofrecer («Pactar plazos» dos veces seguidas) */
  const hechas = new Set(), claveHecha = (id, aid) => ultM ? ultM.anio + '|' + ultM.estacion + '|' + id + '|' + aid : '';
  const hechaYa = (id, aid) => aid !== 'cerrar' && hechas.has(claveHecha(id, aid));
  /* PN7c (fallo 4): a Timón se le puede prometer algo que cuesta. Son acciones que ya da el motor (no hay reglas nuevas): la que atiende
     la crisis ante la Asamblea (revuelta o deudas: plata, un rato y los nobles de la Llanura en contra) o, si no hay, ponerse de parte de la Montaña */
  function accionesTimon() {
    const G = globalThis.POLITEIA_MOTOR; if (!G || !ultM) return []; const todas = G.acciones(ultM);
    const a = todas.find((x) => x.id.startsWith('atender_') && x.lugar === 'asamblea'), b = todas.find((x) => x.id === 'favor_montana');
    const c = todas.find((x) => x.id === 'timon_prestar' && x.posible !== false), out = [];   // PN9: y prestarle de tu bolsa (otra salida, con su coste)
    if (a) out.push({ ...a, textoTimon: 'Prometerle llevar su caso a la Asamblea', pistaTimon: pistaCoste(a, true) });
    else if (b) out.push({ ...b, textoTimon: 'Ponerte de parte de los pobres de la Montaña', pistaTimon: pistaCoste(b, true) });
    if (c) out.push({ ...c, textoTimon: 'Prestarle plata de tu bolsa', pistaTimon: pistaCoste(c, true) });
    return out.filter((a) => !hechaYa('puerta', a.id));
  }
  /* frase de una decisión: por id exacto, por id sin crisis (`atender_a`) o por prefijo (`ley_`) */
  const porAccion = (t, id) => { if (!t) return null; const k = [id, id.split(':')[0], id.split('_')[0] + '_'].find((x) => t[x]); return k ? t[k] : null; };
  function claveSaludo(M, id) {
    if (M.fin) return 'fin'; if (id === 'nobles' && fria(M)) return 'frio';
    const c = M.ciudad; if (c.grano < 20 || M.crisis.some((x) => x.tipo === 'hambre')) return 'hambre'; if (M.crisis.some((x) => x.tipo === 'deudas')) return 'deudas';
    if (M.estacion === 'invierno') return 'invierno'; return c.concordia >= 70 ? 'contento' : 'defecto';
  }
  const elegir = (l) => (l && l.length ? l[nDlg++ % l.length] : '');
  /* PN8: a quién enfada una decisión: los bandos que bajan en su efecto (a.ef si el motor lo da; si no, se busca en los datos del motor por id) */
  const BANDO_CORTO = { llanura: 'la Llanura', costa: 'la Costa', montana: 'la Montaña' };
  function efDe(a) {
    if (a.ef) return a.ef; const D = globalThis.POLITEIA_MOTOR_DATOS; if (!D) return null; const id = a.id || '', [cab, resto] = [id.split('_')[0], id.slice(id.indexOf('_') + 1)];
    const m = /^atender_([ab]):(\w+)/.exec(id); if (m) return (D.CRISIS && D.CRISIS[m[2]] && D.CRISIS[m[2]][m[1]] || {}).ef || null;
    const lista = { ley: D.LEYES, obra: D.OBRAS, ruta: D.RUTAS, colonia: D.COLONIAS, isla: D.ISLAS }[cab], x = lista ? lista.find((y) => y.id === resto) : (D.ACCIONES || []).find((y) => y.id === id);
    return (x && x.ef) || null;
  }
  const enfadaA = (a) => { const b = (efDe(a) || {}).bandos || {}, l = Object.keys(b).filter((k) => b[k] < 0 && BANDO_CORTO[k]).map((k) => BANDO_CORTO[k]); return l.length ? 'enfada a ' + l.join(' y ') : ''; };
  /* PN7g: toda decisión gasta un rato (un sol), salvo la promesa a Timón. PN8: y dice a quién enfada («cuesta 5 de plata, gasta 1 rato ☀ y enfada a la Llanura») */
  const pistaCoste = (a, sinRato) => { if (a.id === 'cerrar') return 'pasa a la estación siguiente'; const c = a.coste || {}, t = []; if (c.plata) t.push(c.plata + ' de plata'); if (c.grano) t.push(c.grano + ' de grano');
    const P = [t.length ? 'cuesta ' + t.join(' y ') : sinRato ? 'no cuesta plata ni grano' : '', sinRato ? 'no gasta rato' : ultM && ultM.ratos === 1 ? 'gasta el último\u00a0rato\u00a0☀' : 'gasta 1\u00a0rato\u00a0☀', enfadaA(a)].filter(Boolean);
    return P.length > 1 ? P.slice(0, -1).join(', ') + ' y ' + P[P.length - 1] : P[0]; };
  const cabecera = (v) => `<p class="pc-quien"><b>${html(v.nombre)}</b><span class="pc-etq">${v.real ? 'personaje real' : 'inventado'}</span></p>`;
  /* ---------- PN7: encuadre de los primeros planos (CA27) ----------
     La cámara se pone delante de la cara (de frente o de tres cuartos), sin casa ni árbol entre ella y la cara, y con al menos
     1,2 m libres detrás de la cabeza. Si delante no hay hueco, el que habla se gira hacia un lado libre y Solón se coloca enfrente. */
  /* PN11 (CA17): en la ciudad, las tres salidas de Salamina con texto corto (el motor guarda el largo): qué haces y, en ≤ 8 palabras, quién gana o pierde */
  const SAL_CORTO = { dil_salamina_zarpar: ['Zarpar a Salamina', '4 plata · gana la Costa; arriesgas naves'], dil_salamina_arbitraje: ['Pedir a Esparta que arbitre', '6 plata · lento; la Costa se impacienta'],
    dil_salamina_renunciar: ['Renunciar a la isla', 'Paz con Mégara; pierde la Costa, grano caro'],
    dil_anarquia_viaje: ['Irte de viaje diez años', 'Tus leyes siguen; los bandos se enconan'], dil_anarquia_tirano: ['Quedarte como tirano', 'Aplaude la Montaña; Llanura y Costa conspiran'],
    dil_anarquia_diez: ['Pactar diez arcontes', '6 plata · hay concordia; nadie del todo contento'],
    dil_guardia_dar: ['Darle la guardia', 'Gana la Montaña; aviso de golpe'], dil_guardia_negar: ['Negarla: las heridas son suyas', 'Ganan Llanura y Costa; la Montaña se alza'],
    dil_guardia_vigilada: ['Guardia corta y vigilada', '8 plata · tus hoplitas enfrente; riesgo a medias'] };   /* PN12 (CA47): la guardia de Pisístrato */   /* PN12 (CA18): el año sin arconte */
  const dichas = new Set(), solidos = [], rc = new THREE.Raycaster(), vO = new THREE.Vector3(), vD = new THREE.Vector3();
  const cabeza = (p) => Hp(p.x, p.z) + (p.dy || 0) + 1.62;
  const difAng = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  function rayo(cx, cy, cz, p) {   // qué hay entre la cámara y la cara (delante) y a cuánto queda lo primero detrás de la cara (detras, en m)
    const hy = cabeza(p); vO.set(cx, cy, cz); vD.set(p.x - cx, hy - cy, p.z - cz); const dc = vD.length(); vD.normalize();
    rc.set(vO, vD); rc.near = 0.05; rc.far = dc + 6; let delante = 0, detras = Infinity;
    for (const h of rc.intersectObjects(solidos, true)) { if (h.distance < dc - 0.35) delante++; else if (h.distance > dc + 0.05) detras = Math.min(detras, h.distance - dc); }
    const lx = -vD.z, lz = vD.x, ll = Math.hypot(lx, lz) || 1;   // y también junto a la cabeza (a los lados y encima): lo que se ve detrás de la cara
    for (const [ox, oy] of [[0.4, 0], [-0.4, 0], [0, 0.35]]) { const px = p.x + lx / ll * ox, py = hy + oy, pz = p.z + lz / ll * ox, d2 = Math.hypot(px - cx, py - cy, pz - cz);
      rc.set(vO.set(cx, cy, cz), new THREE.Vector3(px - cx, py - cy, pz - cz).normalize()); rc.far = d2 + 6;
      for (const h of rc.intersectObjects(solidos, true)) if (h.distance > d2 + 0.05) { detras = Math.min(detras, h.distance - d2); break; } }
    vD.set(p.x - cx, hy - cy, p.z - cz).normalize();
    for (let i = 1; i <= 8; i++) { const t = i / 8; if (H(cx + (p.x - cx) * t, cz + (p.z - cz) * t) > cy + (hy - cy) * t - 0.1) delante++; }
    for (let k = 1; k <= 15; k++) { const t = dc + k * 0.2; if (H(cx + vD.x * t, cz + vD.z * t) > cy + vD.y * t) { detras = Math.min(detras, k * 0.2); break; } }
    return { delante, detras, dc };
  }
  const HUECO = 1.2;   // m libres detrás de la cara (CA27 pide ≥ 1; se deja margen)
  function probar(p, az, hd) { const cx = p.x + Math.sin(az) * hd, cz = p.z + Math.cos(az) * hd, cy = cabeza(p) + Math.sin(0.1) * hd; if (obst.some((o) => Math.hypot(cx - o.x, cz - o.z) < o.r * 0.8)) return { delante: 9, detras: 0 }; return rayo(cx, cy, cz, p); }
  let hueco = HUECO; const bueno = (r) => r.delante === 0 && r.detras >= hueco;
  function encuadre(p, conSolon, hd = 2.7, h = HUECO) {
    hueco = h;
    const cara = p.yaw;   // hacia dónde mira quien habla
    let az = null, peor = null, pm = Infinity;
    for (const hh of [Math.max(h, 2.4), h]) { hueco = hh; for (const k of [0.35, -0.35, 0.6, -0.6, 0.15, -0.15, 0.85, -0.85]) { const a = cara + k, r = probar(p, a, hd); if (bueno(r)) { az = a; break; } const m = r.delante * 10 + Math.max(0, h - r.detras); if (m < pm) { pm = m; peor = a; } } if (az !== null) break; }   /* primero con fondo holgado (2,4 m); si no, con el mínimo */
    hueco = h;
    if (az === null) {   // delante no hay hueco: se gira hacia el lado más abierto
      for (let i = 0; i < 24 && az === null; i++) { const a = cara + Math.PI * (i % 2 ? 1 : -1) * Math.ceil(i / 2) / 12; if (!bueno(probar(p, a, hd))) continue;
        const nueva = a + 0.35, sx = p.x + Math.sin(nueva) * 2.6, sz = p.z + Math.cos(nueva) * 2.6;
        if (conSolon && (obst.some((o) => Math.hypot(sx - o.x, sz - o.z) < o.r + 0.4) || Hp(sx, sz) < 0.5)) continue;
        az = a; p.yaw = nueva; if (conSolon) { solon.x = sx; solon.z = sz; solon.yaw = Math.atan2(p.x - sx, p.z - sz); } }
    }
    if (az === null) az = peor;
    if (!conSolon) p.yaw = az - 0.2 * Math.sign(difAng(az, cara) || 1);   // sin interlocutor (Solón se presenta), mira a la cámara
    cam.hx = p.x; cam.hz = p.z; cam.hd = hd; cam.hAz = az; cam.hdy = (p.dy || 0) + 0.38; cam.voy = 1;
  }
  /* para la prueba de navegador: cómo ha quedado el primer plano con la cámara de verdad */
  function holgura(x, z, n = 16) {   // distancia media y mínima a lo sólido alrededor de (x, z), a la altura de la cabeza (para elegir sitios)
    const y = H(x, z) + 1.6, ds = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; rc.set(vO.set(x, y, z), vD.set(Math.sin(a), 0, Math.cos(a))); rc.near = 0; rc.far = 30; const h = rc.intersectObjects(solidos, true)[0]; ds.push(h ? h.distance : 30); }
    return { min: Math.min(...ds), med: ds.reduce((a, b) => a + b, 0) / n, ds };
  }
  function planoInfo() {
    const p = estado.hablando; if (!p) return null; camera.updateMatrixWorld(); const c = camera.position, dx = c.x - p.x, dz = c.z - p.z, dl = Math.hypot(dx, dz) || 1;
    const r = rayo(c.x, c.y, c.z, p), q = new THREE.Vector3(p.x, cabeza(p), p.z).project(camera);
    return { quien: p.nombre, frente: +((Math.sin(p.yaw) * dx + Math.cos(p.yaw) * dz) / dl).toFixed(2), delante: r.delante, detras: r.detras === Infinity ? 99 : +r.detras.toFixed(2), cara: [+((q.x + 1) / 2).toFixed(2), +((1 - q.y) / 2).toFixed(2)], asentada: (cam.hablaT || 0) > 0.98, alto: +(c.y - cabeza(p)).toFixed(2) };
  }
  function hablar(p) {
    quitarFoco(); guiaHabla(p); estado.sel = null; estado.hablando = p; if (p.voz) estado.ultimo = p; solon.anda = false; estado.destino = null; pista.style.opacity = 0; clearTimeout(tCierre);
    const dx = p.x - solon.x, dz = p.z - solon.z, M = ultM, V = voces(), v = p.voz && V && (V.vozDe ? V.vozDe(p.voz, M) : V.LUGARES[p.voz]);
    solon.yaw = Math.atan2(dx, dz); p.yaw = Math.atan2(-dx, -dz);   // PN7 (CA27): en la conversación siempre te mira; el frío se ve en el gesto y en lo que dice, y fuera de ella, de espaldas
    if (v && M) {
      const sal = v.saludo, clave = claveSaludo(M, p.voz), acts = M.fin || (p.voz === 'puerta' && p.vuelta) ? [] : p.voz === 'puerta' ? accionesTimon() : accionesLugar(p.voz);   // PN11 (CA20): la estación en que vuelve, Timón solo cuenta su vuelta (nada de deudas ni préstamos)
      dialogo = { p, v, id: p.voz, acts }; const pisH = acts.some((a) => a.id.startsWith('dil_guardia_')) && V.PISISTRATO; bocadillo.classList.toggle('pc-gua', !!pisH);   // PN12c: en el Dilema 6 habla Pisístrato, no el heraldo
      const pr = acts.length ? porAccion(v.propone, acts[0].id) : null, crisisAjena = (clave === 'hambre' || clave === 'deudas' || clave === 'frio') && !(acts[0] && acts[0].id.startsWith('atender_')), propone = pr;   /* el saludo es lo que propone la primera acción; si hay hambre, deudas o frío que ella no atiende, manda el estado */
      const primera = v.primera && !M.fin && !dichas.has(p.voz) ? v.primera : null;   // PN7c (fallo 6): cuenta como dicha solo si se leyó (se respondió o estuvo abierta 2,5 s); si no, vuelve a salir
      dialogo.primera = !!primera; dialogo.t0 = performance.now();   // PN7: la primera vez, su frase de presentación (Timón, Megacles)
      if (fria(M) && p.voz === 'nobles') p.gest = { tipo: 'brazos', t0: estado.t, dur: 1.6 };
      const ultimo = M.ratos === 1 && !M.fin && acts.length ? '<p class="pc-ultimo">☀ Último rato: luego vuelves a casa</p>' : '';   // PN8 (CA3 · E11): nunca se cierra la estación sin este aviso
      const vu = (p.voz === 'puerta' && p.vuelta ? `<p class="pc-vuelta" style="font-style:italic;margin:0 0 .3em;opacity:.85">${html(p.vuelta.frase)}</p>` : '') +
        (acts.some((a) => a.id.startsWith('dil_guardia_')) ? `<p class="pc-vuelta" style="font-style:italic;margin:0 0 .3em;opacity:.85">${html(GUA_SOLON)}</p>` : '');   // PN12 (CA47): Solón, viejo, habla en contra   // PN11 (CA20): la estación en que Timón vuelve
      decir(cabecera(pisH || v) + ultimo + vu + `<p class="pc-frase">«${html(gl(pisH ? pisH.frase : v.vuelve || primera || (propone && !crisisAjena && !M.fin ? propone : elegir(sal[clave] || sal.defecto))))}»</p><div class="pc-frases">` +
        acts.map((a, i) => { const c = SAL_CORTO[a.id]; return `<button type="button" data-i="${i}" data-a="${html(a.id)}"><b>${html(gl(c ? c[0] : a.textoTimon || a.texto.replace(/\s*\([^)]*nivel[^)]*\)/, '')))}</b><small>${html(c ? c[1] : gl(a.pistaTimon || pistaCoste(a)))}</small></button>`; }).join('') +
        (M.fin ? '' : '<button type="button" data-i="-1" class="pc-no"><b>Ahora no</b></button>') + '</div>');
      if (M.fin) { p.gest = { tipo: 'asiente', t0: estado.t, dur: 1.4 }; tCierre = setTimeout(cerrarDialogo, 3000); }
    } else { dialogo = { p, v: null, id: null, acts: [], t0: performance.now() }; decir(`<p class="pc-quien"><b>${p.nombre === 'Campesino' ? 'Campesino de la Llanura' : 'Vecina de la ciudad'}</b><span class="pc-etq">inventado</span></p><p class="pc-frase">«Buen día, Solón. Dicen que el pueblo espera tus leyes.»</p><div class="pc-frases"><button type="button" data-i="-1" class="pc-no"><b>Ahora no</b></button></div>`); }   // PN7c: también con quien no tiene voz hay diálogo, y «Ahora no» lo cierra (antes no había y la vecina se quedaba abierta)
    if (dialogo && dialogo.v && bocadillo.classList.contains('pc-gua') && guaM && guaM.pis.visible) { const q = guaM.pis.position; encuadre({ x: q.x, z: q.z, yaw: guaM.pis.rotation.y, dy: 0 }, false, 2.4); return; }   // PN12c: en primer plano, Pisístrato con su venda
    encuadre(p, true);   /* PN7 (CA27): primer plano de frente, sin casa por medio ni muro a menos de 1 m detrás de la cara */
  }
  /* responder(i): toca la respuesta i; el interlocutor reacciona con una frase y un gesto, y el bocadillo se cierra solo */
  function responder(i, enMundo) {
    const d = dialogo, G = globalThis.POLITEIA_MOTOR; if (!d) { if (bocadillo.classList.contains('pc-abierto')) { cerrarDialogo(); return true; } return false; }
    if (i < 0 || i >= d.acts.length) { if (d.primera) dichas.add(d.id); cerrarDialogo(); return true; }   // «Ahora no» cierra siempre, al momento
    if (!G) return false; if (d.primera) dichas.add(d.id);
    const a = d.acts[i];
    if (enMundo === true && a.id.startsWith('dil_salamina_') && !ultM.fin && !cam.sal) { iniciarFlota(d, a); return true; }
    if (enMundo === true && a.id.startsWith('dil_anarquia_') && !ultM.fin && !cam.sal) { iniciarAnq(d, a); return true; }
    if (enMundo === true && a.id.startsWith('dil_guardia_') && !ultM.fin && !cam.sal) { iniciarGua(d, a); return true; }   /* PN12 (CA47 · E16): la guardia de Pisístrato, con su escena */   /* PN12 (CA18): cada salida del año sin arconte, con su escena */   /* PN11 (CA17): Salamina se decide en el diálogo y se ve en la bahía */
    if (enMundo === true && d.id === 'asamblea' && a.id.startsWith('ley_') && !ultM.fin && !cam.asam) { iniciarAsamblea(d, a); return true; }   /* PN10b (CA15): tocada en pantalla, la ley se vota en el mundo; API.responder(i) sigue siendo el atajo directo de las pruebas */
    const M = ultM, rt0 = M.ratos, pre = { r0: G.resumen(M), ini0: ini, est0: M.estacion, anio0: M.anio, n0: M.cronica.length }; hechas.add(claveHecha(d.id, a.id)); G.jugar(M, a.id); if (d.id === 'puerta' && !a.id.startsWith('cerrar') && M.ratos === rt0 - 1 && M.ratos > 0) M.ratos++;   /* PN7e: la promesa a Timón no gasta rato (el caso se lleva en la Asamblea): a ella se llega con 3 */
    return trasDecidir(d, a, pre);
  }
  function trasDecidir(d, a, pre) {   // lo que sigue a decidir: estación cerrada o reacción del interlocutor
    const G = globalThis.POLITEIA_MOTOR, M = ultM, r = d.v.reaccion, { r0, ini0, est0, anio0, n0 } = pre;
    const cerro = a.id === 'cerrar' || !!M.fin || M.estacion !== est0 || M.anio !== anio0;   // PN7: también al gastar el último rato
    if (a.id.startsWith('dil_')) { const n = M.cronica.slice().reverse().find((c) => c.tipo === 'dilema'); if (n) { API.dilemaVis = { id: a.id, texto: n.texto }; rotuloPaseo(n.texto); clearTimeout(tDil); tDil = setTimeout(() => { if (!cam.paseo) rotuloPaseo(''); }, API.dilemaMs); } }   /* PN10b (CA14): lo decidido en un dilema queda a la vista: rótulo con su resultado */
    if (cerro) lineaFija = lineaTxt(r0, 0);   // CA2: mientras se lee el cierre, arriba sigue la estación que acaba, ya sin ratos
    aplicarMotor(M); if (opciones.alCambiar) opciones.alCambiar(M);
    if (cerro) { guiaFin(); cerrarDialogo(); finEstacion(M, a, ini0, est0, anio0); return true; }
    cambioPalabras(M, a, r0, n0); guiaDecide(d.id);
    let clave = a.id === 'cerrar' ? 'cerrar' : 'gracias', gst = 'asiente';
    if (a.id.startsWith('ley_')) { const n = M.cronica.slice().reverse().find((c) => c.tipo === 'ley'), no = !!(n && /rechaza/.test(n.texto)); clave = no ? 'rechazado' : 'aprobado'; gst = no ? 'brazos' : 'asiente'; }
    else if (a.id.startsWith('atender_') || a.id.startsWith('favor_')) gst = 'brazos';
    if (d.id === 'nobles' && fria(M) && clave !== 'rechazado') clave = 'frio';
    const tr = (clave === 'gracias' || clave === 'cerrar') ? porAccion(d.v.tras, a.id) : null, frase = M.fin ? elegir(d.v.saludo.fin) : (tr && !(d.id === 'nobles' && fria(M)) ? elegir(tr) : elegir(r[clave] || r.gracias));
    d.p.gest = { tipo: gst, t0: estado.t, dur: 1.4 }; d.acts = [];
    decir(cabecera(d.v) + `<p class="pc-frase">«${html(gl(frase))}»</p>`); clearTimeout(tCierre); tCierre = setTimeout(cerrarDialogo, API.reaccionMs);
    return true;
  }
  bocadillo.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button[data-i]'); if (b) responder(parseInt(b.dataset.i, 10), true); });
  function hablarCon(id) {                                                 // para pruebas: abre el diálogo del interlocutor de ese lugar sin andar
    const p = gente.find((q) => q.voz === id); if (!p || !solon) return false;
    const d = Math.hypot(p.x - solon.x, p.z - solon.z); if (d > 3.6 || d < 1.5) { const k = d || 1; solon.x = p.x + (solon.x - p.x) / k * 3.0; solon.z = p.z + (solon.z - p.z) / k * 3.0; if (!d) solon.z = p.z + 3; }
    cam.tx = solon.x; cam.tz = solon.z; ponerMapa(false); hablar(p); return true;
  }
  const posGente = (p, hy) => new THREE.Vector3(p.x, Hp(p.x, p.z) + hy, p.z);
  /* PN7f: elegir por el cuerpo entero. Para cada persona, el segmento pies→cabeza (1,8 m) en pantalla; vale si el toque queda a menos de
     max(r, medio ancho del cuerpo + 24 px). Gana la que señala la guía, salvo que el toque caiga DENTRO del cuerpo de otra y no del suyo;
     si no, la de menor distancia al segmento */
  const tA = new THREE.Vector3(), tB = new THREE.Vector3();
  /* PN8 (fallo 2): el toque se mide con la cámara y las posiciones del momento en que bajó el dedo (lo que el jugador veía),
     no con las de cuando lo levanta: si la cámara sigue girando, ya no elige al de al lado */
  function medirToque(p0, sx, sy, C = camera, q = null) {
    const p = q || p0, y = Hp(p.x, p.z) + (p.dy || 0);
    tA.set(p.x, y, p.z).applyMatrix4(C.matrixWorldInverse); tB.set(p.x, y + 1.8, p.z).applyMatrix4(C.matrixWorldInverse);
    if (tA.z > -C.near || tB.z > -C.near) return null;   // detrás de la cámara: fuera
    tA.set(p.x, y, p.z).project(C); tB.set(p.x, y + 1.8, p.z).project(C);
    const ax = (tA.x + 1) / 2 * innerWidth, ay = (1 - tA.y) / 2 * innerHeight, bx = (tB.x + 1) / 2 * innerWidth, by = (1 - tB.y) / 2 * innerHeight;
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, t = clamp(((sx - ax) * dx + (sy - ay) * dy) / l2, 0, 1), d = Math.hypot(sx - (ax + t * dx), sy - (ay + t * dy));
    const medio = Math.sqrt(l2) * 0.3 / 1.8 + 3;   // medio ancho del cuerpo (~0,3 m) en px
    return { d, medio, alto: Math.sqrt(l2), dentro: d <= medio + 3 };
  }
  let diagEl = null, diagFin = null;
  function personaEn(sx, sy, r = 40, foto = null) {
    const c = [], g = guiaPaso === 'a' ? guiaObj : guiaAro, C = foto ? foto.cam : camera; if (!foto) camera.updateMatrixWorld();
    for (const p of gente) {
      if (p === solon || p.oculta) continue; const m = medirToque(p, sx, sy, C, foto && foto.pos.get(p));
      if (m && m.d < Math.max(r, m.medio + 24, m.alto < 60 ? 44 : 0)) c.push({ p, ...m });   // figuras pequeñas (< 60 px): margen ≥ 44 px
    }
    /* PN7g: tocar (o casi) el aro dorado de quien espera es tocarle a él, salvo que el toque caiga en el cuerpo de otro
       interlocutor que está fuera del aro (un vecino o un ciudadano que tape el aro no se lo lleva; Timón junto al aro del mercader, sí) */
    const sA = arosVisibles(); if (sA.length) { const s = suelo(sx, sy, C); let mA = null, oA = null, dA = 1.9; if (s) for (const p of sA) { const o = sitioAro(p), d = Math.hypot(s.x - o.x, s.z - o.z); if (d < dA) { dA = d; mA = p; oA = o; } }
      if (mA && !c.some((q) => q.p !== mA && q.p.voz && q.dentro && Math.hypot(q.p.x - oA.x, q.p.z - oA.z) > 1.4)) { diagEl = { toque: [Math.round(sx), Math.round(sy)], guia: guiaPaso, aro: mA.voz || mA.nombre, elegido: mA.voz || mA.nombre }; return mA; } }
    /* el blanco preferido: el de la guía, el último con quien se habló o a quien se fue (Timón tras «Ahora no» sigue esperando) y quien espera con aro */
    const pref = (q) => q.p === g || q.p === estado.ultimo || (q.p.voz && esperanIds.includes(q.p.voz));
    let el = null; const pc = c.filter(pref).sort((a, b) => (b.p === g) - (a.p === g) || (b.p === estado.ultimo) - (a.p === estado.ultimo) || a.d - b.d)[0];
    if (pc && !c.some((q) => q !== pc && q.dentro && ((!pc.dentro && pc.d > 1.5 * q.d) || (q.d <= 0.5 * q.medio && pc.d > q.d + 12)))) el = pc;   // gana salvo que el toque caiga dentro de otra y lejos del blanco. PN8: o en el centro del cuerpo de otra (el dedo justo encima)
    if (!el && c.length) el = c.slice().sort((a, b) => a.d - b.d)[0];
    const nm = (p) => p && (p.voz || p.nombre);
    diagEl = { toque: [Math.round(sx), Math.round(sy)], guia: guiaPaso, blancoGuia: nm(g), ultimo: nm(estado.ultimo), cands: c.map((q) => [nm(q.p), Math.round(q.d), Math.round(q.medio), Math.round(q.alto), q.dentro]), elegido: nm(el && el.p) };
    return el ? el.p : null;
  }
  const arosVisibles = () => gente.filter((p) => p.voz && !cam.mapa && estado.hablando !== p && (esperanIds.includes(p.voz) || p === guiaAro));
  function suelo(sx, sy, C = camera) {                                     // el rayo baja hasta tocar el relieve
    const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(sx / innerWidth * 2 - 1, -(sy / innerHeight) * 2 + 1), C);
    const o = rc.ray.origin, d = rc.ray.direction;
    for (let t = 0.5; t < 400; t += t < 40 ? 0.4 : 1.5) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (y < Hp(x, z)) return { x, z }; }
    return null;
  }
  function irA(x, z, hablarCon) { quitarFoco(); if (guiaPaso === 'a' && guiaPunto && Math.hypot(x - guiaPunto.x, z - guiaPunto.z) < 3) guiaVa('b'); estado.destino = { x, z }; estado.queHablar = hablarCon || null; estado.sel = hablarCon || null; estado.ruta = null; marcaDestino.position.set(x, Hp(x, z) + 0.1, z); marcaDestino.material.opacity = 1; marcaDestino.scale.setScalar(1); if (estado.hablando) cerrarDialogo(); pista.style.opacity = 0; }

  /* gestos */
  /* PN7f: hablar es TOCAR a alguien (dedo abajo y arriba, < 12 px y < 0,8 s). Arrastrar gira la cámara y nunca elige; dos dedos, acercar */
  const punt = new Map(); let g0 = null, pinch0 = 0;
  /* la foto del toque: la cámara tal como se pintó el último cuadro (nada la mueve entre el cuadro y el evento) y dónde estaba cada uno */
  /* PN10 (fallo 1): la foto se toma al PINTAR cada cuadro (cámara y sitio de cada uno tal como salieron en pantalla), no al bajar el dedo.
     Se guardan los últimos cuadros: con la cámara girando a ~1 imagen/s, el dedo apunta a veces a lo que se vio un cuadro antes (el tiempo
     de reacción). Al tocar se mira el cuadro en pantalla y los que se vieron en los 600 ms anteriores; gana el más nuevo donde el dedo cae dentro de un cuerpo */
  const vistos = [], VISTO_MS = 600;
  function guardarCuadro() {
    camera.updateMatrixWorld(); let f = vistos.length >= 4 ? vistos.shift() : { cam: camera.clone(false), pos: new Map() };
    f.t = performance.now(); API.nCuadro = (API.nCuadro || 0) + 1; f.cam.matrixAutoUpdate = false; f.cam.matrixWorldAutoUpdate = false; f.cam.matrixWorld.copy(camera.matrixWorld); f.cam.matrixWorldInverse.copy(camera.matrixWorldInverse); f.cam.projectionMatrix.copy(camera.projectionMatrix); f.cam.projectionMatrixInverse.copy(camera.projectionMatrixInverse); f.cam.near = camera.near;
    for (const p of gente) { const q = f.pos.get(p); if (q) { q.x = p.x; q.z = p.z; q.dy = p.dy; } else f.pos.set(p, { x: p.x, z: p.z, dy: p.dy }); } vistos.push(f); if (API.alPintar) API.alPintar();   // pruebas: justo después de pintar un cuadro
  }
  const copiaFoto = (f) => { const cm = f.cam.clone(false); cm.matrixWorld.copy(f.cam.matrixWorld); cm.matrixWorldInverse.copy(f.cam.matrixWorldInverse); cm.projectionMatrix.copy(f.cam.projectionMatrix); cm.projectionMatrixInverse.copy(f.cam.projectionMatrixInverse); cm.matrixAutoUpdate = false; cm.matrixWorldAutoUpdate = false;
    return { t: f.t, cam: cm, pos: new Map([...f.pos].map(([p, q]) => [p, { ...q }])) }; };
  const fotoAhora = () => { camera.updateMatrixWorld(); return copiaFoto({ t: performance.now(), cam: camera, pos: new Map(gente.map((p) => [p, { x: p.x, z: p.z, dy: p.dy }])) }); };
  /* las fotos del toque, de la más nueva (la que está en pantalla) a la más vieja que aún se veía hace < 600 ms */
  const fotoToque = () => { const ahora = performance.now(), r = []; if (!vistos.length) return [fotoAhora()];
    for (let i = vistos.length - 1; i >= 0; i--) { if (i < vistos.length - 1 && ahora - vistos[i + 1].t > (API.vistoMs ?? VISTO_MS)) break; r.push(copiaFoto(vistos[i])); } return r; };
  function elegirEnFotos(sx, sy, fotos) {
    API.fotosToque = fotos.map((f) => Math.round(performance.now() - f.t));   // pruebas: cuántos cuadros se miraron y su edad (ms)
    for (const f of fotos) { const p = personaEn(sx, sy, 40, f); if (p && (fotos.length === 1 || (medirToque(p, sx, sy, f.cam, f.pos.get(p)) || {}).dentro)) return { p, f }; }
    const f = fotos[0]; return { p: personaEn(sx, sy, 40, f), f };   // nadie bajo el dedo en ninguna: decide la de la pantalla
  }
  lienzo.addEventListener('pointerdown', (e) => { cam.plano = false;   // PN12c: tocar la pantalla acaba el plano de escena (vuelven los avisos)

    if (cam.mapa) return; try { lienzo.setPointerCapture(e.pointerId); } catch (er) { /* puntero sin captura (eventos sintéticos de las pruebas) */ } punt.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punt.size === 1) g0 = { x: e.clientX, y: e.clientY, t: performance.now(), mov: false, foto: fotoToque() };
    else { g0 && (g0.mov = true); const a = [...punt.values()]; pinch0 = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); }
  });
  lienzo.addEventListener('pointermove', (e) => {
    const q = punt.get(e.pointerId); if (!q) return; const dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY;
    if (punt.size === 2) { const a = [...punt.values()], d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); if (pinch0 > 0) cam.d = clamp(cam.d * pinch0 / d, 3.2, 26); pinch0 = d; return; }
    if (g0 && !g0.mov && Math.hypot(e.clientX - g0.x, e.clientY - g0.y) > 12) g0.mov = true;
    if (g0 && g0.mov) { cam.az -= dx * 0.0065; cam.el = clamp(cam.el + dy * 0.004, 0.08, 1.2); cam.tocado = performance.now(); }
  });
  const fin = (e) => { punt.delete(e.pointerId); pinch0 = 0;
    if (e.type === 'pointerup' && g0 && punt.size === 0 && !g0.mov && !cam.vuelo && !cam.paseo && performance.now() - g0.t < 800) { const { p, f } = elegirEnFotos(g0.x, g0.y, g0.foto); if (p) irAHablar(p); else { const s = suelo(g0.x, g0.y, f.cam); if (s) irA(s.x, s.z); } }
    if (!punt.size) g0 = null; };
  lienzo.addEventListener('pointerup', fin); lienzo.addEventListener('pointercancel', fin);
  /* PN7f: ir a hablar con p. Cerca (≤ 2,5 m), habla ya; si no, Solón anda a ~2 m de p (por su lado, fuera de obstáculos) con un aro sobre p.
     Si se atasca, prueba otro punto alrededor (8 ángulos); si al final queda a ≤ 4 m, habla igual; si no, avisa «No llego hasta …» y se para */
  function puntoJunto(p, az0, probados = []) {
    for (const r of [2, 2.7]) for (const k of [0, 1, -1, 2, -2, 3, -3, 4]) {
      const a = az0 + k * Math.PI / 4, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r;
      if (Hp(x, z) < 0.6 || obst.some((o) => Math.hypot(x - o.x, z - o.z) < o.r + 0.6) || probados.some((q) => Math.hypot(x - q.x, z - q.z) < 1)) continue;
      return { x, z };
    }
    return null;
  }
  function irAHablar(p) {
    if (estado.hablando) cerrarDialogo(); estado.intentos = 0; estado.probados = []; estado.porCamino = false; estado.ultimo = p; diagFin = null;
    if (Math.hypot(p.x - solon.x, p.z - solon.z) <= 2.5) { estado.destino = null; estado.queHablar = null; hablar(p); return; }
    if ((p.dy || 0) > 0.3) {   // PN7g: subido (el heraldo en la tribuna): a ≤ 6 m habla ya; si no, va al aro al pie de los escalones
      if (Math.hypot(p.x - solon.x, p.z - solon.z) <= 6) { estado.destino = null; estado.queHablar = null; hablar(p); return; }
      const o = sitioAro(p); irA(o.x, o.z, p); return; }
    const q = puntoJunto(p, Math.atan2(solon.x - p.x, solon.z - p.z)); if (q) irA(q.x, q.z, p); else noLlego(p);
  }
  function llegarA(p, dest) {
    const dd = Math.hypot(p.x - solon.x, p.z - solon.z); diagFin = { dist: Math.round(dd * 10) / 10, intentos: estado.intentos || 0, atasco: !!solon.atasco, porCamino: !!estado.porCamino };
    if (dd <= 4) { hablar(p); return; }
    if ((p.dy || 0) > 0.3) {   // PN7g: al heraldo nunca «No llego»: cerca del aro (≤ 8 m) o del heraldo (≤ 6 m) habla; si no, rodea por los caminos una vez y habla
      const o = sitioAro(p); if (dd <= 6 || Math.hypot(o.x - solon.x, o.z - solon.z) <= 8 || estado.porCamino) { hablar(p); return; }
      estado.porCamino = true; estado.intentos = 1; irA(o.x, o.z, p); estado.ruta = ruta(nodoCerca(solon.x, solon.z), nodoCerca(o.x, o.z)).map((n) => [n[0], n[1]]); return; }
    if (dest) (estado.probados ||= []).push(dest);
    if (dest && !estado.porCamino) { estado.porCamino = true; estado.intentos = (estado.intentos || 0) + 1; irA(dest.x, dest.z, p); estado.ruta = ruta(nodoCerca(solon.x, solon.z), nodoCerca(dest.x, dest.z)).map((n) => [n[0], n[1]]); return; }   // primero, por los caminos
    if ((estado.intentos = (estado.intentos || 0) + 1) <= 8) { const q = puntoJunto(p, Math.atan2(solon.x - p.x, solon.z - p.z), estado.probados); if (q) { irA(q.x, q.z, p); return; } }
    if (Math.hypot(p.x - solon.x, p.z - solon.z) <= 6) { hablar(p); return; }   // al rendirse a ≤ 6 m, habla igual
    noLlego(p);
  }
  function noLlego(p) {
    diagFin = { ...(diagFin || {}), noLlego: true };
    estado.sel = null; estado.destino = null; estado.queHablar = null; solon.anda = false; solon.vel = 0; marcaDestino.material.opacity = 0;
    const fr = $('frase'); clearTimeout(tFrase); fr.textContent = 'No llego hasta ' + (p.nombre === 'Heraldo' ? 'el heraldo' : p.nombre || 'allí'); fr.style.opacity = 1; tFrase = setTimeout(() => { fr.style.opacity = 0; }, 4000);
  }
  lienzo.addEventListener('wheel', (e) => { e.preventDefault(); cam.d = clamp(cam.d * (1 + Math.sign(e.deltaY) * 0.1), 3.2, 26); }, { passive: false });
  lienzo.addEventListener('contextmenu', (e) => e.preventDefault());
  const teclas = {}; onW('keydown', (e) => { teclas[e.code] = true; }); onW('keyup', (e) => { teclas[e.code] = false; });
  let ratonDown = false; lienzo.addEventListener('mousedown', (e) => { if (e.button === 2) ratonDown = true; }); onW('mouseup', () => { ratonDown = false; });
  onW('mousemove', (e) => { if (ratonDown) { cam.az -= e.movementX * 0.005; cam.el = clamp(cam.el + e.movementY * 0.004, 0.08, 1.2); cam.tocado = performance.now(); } });

  /* mapa: vista cenital con lugares rotulados */
  const rotDiv = $('rotulos'); const rots = {};
  const VISTAS = {   // gobernante (dx, dz respecto al lugar) y cámara (az, el, d) de cada encuadre
  agora: { x: 1, z: 6.5, az: 0.55, el: 0.3, d: 8.5 }, puerto: { px: 1.2, pz: 19, az: Math.PI - 0.12, el: 0.3, d: 9.5, dy: 0.6 },
  asamblea: { x: 4.5, z: 8, az: 0.5, el: 0.28, d: 14, dy: 2.4 }, playa: { px: 12, pz: 26, az: -1.9, el: 0.25, d: 9, dy: 0.5 }, santuario: { x: 0, z: 8, az: 0.3, el: 0.3, d: 12 }, consejo: { x: 0, z: 5, az: 0.2, el: 0.3, d: 9 },
  nobles: { x: 3, z: 6, az: 0.3, el: 0.3, d: 10 }, casa: { x: 0, z: 5, az: 0.3, el: 0.3, d: 9 }, puerta: { x: 0, z: 4, az: 0.3, el: 0.3, d: 9 },
};
function ponEn(id) {   // teletransporta al gobernante y encuadra el lugar (para pruebas y capturas)
  const l = LUG[id] || { x: 0, z: 0 }, v = VISTAS[id]; if (!v || !solon) return false;
  solon.x = v.px ?? l.x + v.x; solon.z = v.pz ?? l.z + v.z; solon.yaw = Math.PI; solon.anda = false; estado.destino = null; ponerMapa(false); cerrarDialogo();
  cam.az = v.az; cam.el = v.el; cam.d = v.d; cam.dy = v.dy || 0; cam.tx = solon.x; cam.tz = solon.z;
  const dh = innerWidth > innerHeight ? 1.25 : 1, bx = Math.sin(v.az) * v.d * dh, bz = Math.cos(v.az) * v.d * dh, L2 = bx * bx + bz * bz;   // aparta a los vecinos de la línea gobernante–cámara
  for (const p of gente) { if (p === solon || p.nombre === 'Heraldo' || p.nombre === 'Ciudadano') continue; const rx = p.x - solon.x, rz = p.z - solon.z, t = clamp((rx * bx + rz * bz) / L2, 0, 1), px = rx - bx * t, pz = rz - bz * t, d = Math.hypot(px, pz);
    if (d < 4.5) { const k = d > 0.01 ? 6 / d : 1; p.x = solon.x + bx * t + (d > 0.01 ? px * k : 6); p.z = solon.z + bz * t + (d > 0.01 ? pz * k : 0); p.ruta = []; p.espera = 30; } }
  return true;
}
function irALugar(id) {
    const l = LUG[id]; if (!l || !solon) return false; if (guiaPaso === 'd' && id === 'nobles') guiaVa('e');
    const dz = { santuario: 6, asamblea: 9, puerto: 2, puerta: 5 }[id] ?? 3;
    solon.x = id === 'nobles' ? MEG.x + 0.8 : l.x + (id === 'agora' ? 3 : 0); solon.z = id === 'nobles' ? MEG.z + 4.6 : l.z + dz; solon.yaw = Math.PI; solon.anda = false; estado.destino = null; ponerMapa(false); cam.az = 0; cam.tx = solon.x; cam.tz = solon.z; return true;
  }
  for (const [id, l] of Object.entries(LUG)) { const b = document.createElement('div'); b.className = 'pc-rot pc-btn' + (id === 'agora' ? ' pc-espera' : ''); b.textContent = l.n; b.setAttribute('role', 'button'); b.dataset.id = id; rotDiv.appendChild(b); rots[id] = b;
    b.addEventListener('click', () => irALugar(id)); }
  const rotMeg = document.createElement('div'); rotMeg.className = 'pc-rot pc-nombre'; rotMeg.textContent = 'Megacles'; rotMeg.style.display = 'block'; rotDiv.appendChild(rotMeg);
  function ponerMapa(on) { cam.mapa = on; if (on && guiaPaso === 'c') guiaVa('d'); $('mapa').setAttribute('aria-pressed', on); if (on) { cerrarDialogo(); estado.destino = null; solon.anda = false; } for (const r of Object.values(rots)) r.style.display = on ? 'block' : 'none'; cajaSombra(on ? 86 : 34); pista.style.opacity = on ? 0 : pista.style.opacity; scene.fog.far = on ? 1200 : 640; scene.fog.near = on ? 600 : 190; }
  $('mapa').addEventListener('click', () => ponerMapa(!cam.mapa));
  function proyectar(v) { const q = v.clone().project(camera); return [(q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight, q.z < 1]; }

  /* ---------------- bucle ---------------- */
  function tamano() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  onW('resize', tamano); tamano();
  const fuerza = new THREE.Vector3(); const mirar = new THREE.Vector3(); const qpos = new THREE.Vector3();
  const hb0 = (hb) => hb > 0.02;
  /* PN7b (CA31): la cámara al hombro nunca se mete en una casa ni queda tapada. Rayos en los dos sentidos (desde dentro de una casa
     no se ve su pared) y al relieve. Si detrás de Solón hay algo, gira hacia el lado libre más cercano y, si no, se acerca; nunca sube a vista de pájaro. */
  const vA = new THREE.Vector3(), vB = new THREE.Vector3();
  function tapa(x0, y0, z0, x1, y1, z1, margen = 0.05) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, L = Math.hypot(dx, dy, dz); if (L < 0.05) return false;
    rc.near = 0.05; rc.far = Math.max(0.06, L - margen);
    const ss = solidos.concat(toldoMallas);
    rc.set(vA.set(x0, y0, z0), vB.set(dx / L, dy / L, dz / L)); if (rc.intersectObjects(ss, true).length) return true;
    rc.set(vA.set(x1, y1, z1), vB.set(-dx / L, -dy / L, -dz / L)); if (rc.intersectObjects(ss, true).length) return true;
    for (let i = 1; i < 10; i++) { const t = i / 10; if (Hp(x0 + dx * t, z0 + dz * t) > y0 + dy * t - 0.05) return true; }
    return false;
  }
  function poseHombro(az, d, el) {   // dónde queda la cámara de seguimiento para ese giro (mismas cuentas que paso())
    const hor = innerWidth > innerHeight, e = hor ? el * 0.8 : el, dd = hor ? d * 1.25 : d, k = cam.hombro || 0;
    const tx = solon.x + Math.cos(az) * k, tz = solon.z - Math.sin(az) * k, ty = Hp(tx, tz) + 1.35 + (cam.dy || 0);
    return { tx, ty, tz, x: tx + Math.sin(az) * Math.cos(e) * dd, y: ty + Math.sin(e) * dd, z: tz + Math.cos(az) * Math.cos(e) * dd };
  }
  function camLibre(az, d, el, bordes) {
    const c = poseHombro(az, d, el), y0 = Hp(solon.x, solon.z); if (c.y < H(c.x, c.z) + 0.6) return false;
    if (tapa(solon.x, y0 + 1.55, solon.z, c.x, c.y, c.z) || tapa(solon.x, y0 + 0.7, solon.z, c.x, c.y, c.z) || tapa(c.tx, c.ty, c.tz, c.x, c.y, c.z)) return false;
    { const f = Math.atan2(c.tx - c.x, c.tz - c.z), up = Math.tan(camera.fov * Math.PI / 360) * 0.8; rc.near = 0.05; rc.far = 3; rc.set(vA.set(c.x, c.y, c.z), vB.set(Math.sin(f), up, Math.cos(f)).normalize()); if (rc.intersectObjects(toldoMallas, false).length) return false; }   // sin toldo pegado encima del cuadro
    if (!bordes) return true;
    /* y sin pared pegada a los lados del cuadro (tumbado se ve mucho de lado: PN7b) */
    const hf = Math.atan(Math.tan(camera.fov * Math.PI / 360) * innerWidth / innerHeight) * 0.85, f = Math.atan2(c.tx - c.x, c.tz - c.z);
    for (const sg of [-1, 1]) for (const fa of [0.45, 0.7, 1]) for (const up of [-0.15, 0.12, 0.4]) { const a = f + sg * hf * fa / 0.85; rc.near = 0.05; rc.far = 7; rc.set(vA.set(c.x, c.y - 0.3, c.z), vB.set(Math.sin(a), up, Math.cos(a)).normalize()); if (rc.intersectObjects(solidos, true).length) return false; }   /* PN7d: todo el tercio lateral (antes un rayo por lado), a 7 m: la casa de Solón ya no queda pegada a la derecha tumbado */
    return true;
  }
  const GIROS = [0, 0.2, -0.2, 0.4, -0.4, 0.6, -0.6, 0.85, -0.85, 1.1, -1.1, 1.4, -1.4, 1.75, -1.75, 2.1, -2.1, 2.5, -2.5, 2.9, -2.9];
  function buscarHombro(az0, d, el, fijo) {
    if (fijo) { for (const dk of [1, 0.78, 0.6, 0.45, 0.35]) if (camLibre(az0, d * dk, el)) return { az: az0, dk }; for (const k of GIROS.slice(1, 7)) for (const dk of [1, 0.7, 0.45]) if (camLibre(az0 + k, d * dk, el)) return { az: az0 + k, dk, desvio: true }; return { az: az0, dk: 0.35 }; }   /* PN7c: si al arrastrar no hay hueco (un toldo encima), se desvía un poco en vez de meterse dentro */   // mientras arrastras: tu giro manda; solo se acerca
    for (const k of GIROS.slice(0, 13)) if (camLibre(az0 + k, d, el, true)) return { az: az0 + k, dk: 1 };   // primero, cuadro limpio sin girar demasiado
    for (const dk of [1, 0.78, 0.6, 0.45]) { if (d * dk < 2.2 && dk < 1) break; for (const k of GIROS) if (camLibre(az0 + k, d * dk, el)) return { az: az0 + k, dk }; }
    return null;
  }
  /* a quién manda buscar la guía: la cámara se orienta para dejarlo ver (Timón, luego Megacles, el heraldo, tu esposa) */
  function guiaMira() {
    if (!guiaPaso) return null; if (guiaPaso === 'a') return guiaObj || null;
    if (guiaAro) return guiaAro; return null;
  }
  /* dónde va el aro dorado de alguien: a sus pies; si está subido en la tribuna, en el suelo delante de los escalones (si no, lo tapa el muro) */
  function sitioAro(p) {
    if ((p.dy || 0) > 0.3) { const x = p.x + Math.sin(p.yaw) * 3.1, z = p.z + Math.cos(p.yaw) * 3.1; return { x, y: Hp(x, z) + 0.1, z }; }
    return { x: p.x, y: Hp(p.x, p.z) + (p.dy || 0) + 0.1, z: p.z };
  }
  /* el aro que pide la guía ahora mismo: el del suelo (paso a) o el del interlocutor */
  function aroObjetivo() {
    if (!guiaPaso || cam.mapa) return null;
    if (guiaPaso === 'a' && guiaPunto) return { x: guiaPunto.x, y: Hp(guiaPunto.x, guiaPunto.z) + 0.12, z: guiaPunto.z };
    if (guiaAro && estado.hablando !== guiaAro) return sitioAro(guiaAro);
    return null;
  }
  const flecha = $('flecha'); let tFlecha = 0; const vistaAro = { hay: false, dentro: false, tapado: false, flecha: false, x: 0, y: 0 };
  function zonaLibre() {   // la parte de la pantalla donde un aro se ve: sin la línea de arriba ni la caja de la guía
    const top = innerWidth > innerHeight ? 64 : 92, g = $('guia'), rg = g && g.style.display !== 'none' ? g.getBoundingClientRect() : null;
    const sb = $('saltar'), rs = sb && !sb.hidden ? sb.getBoundingClientRect() : null, bottom = Math.min(rg && rg.height ? rg.top - 10 : innerHeight - 14, rs && rs.height ? rs.top - 8 : innerHeight);   // tumbado, la caja de la guía va abajo a la derecha: se quita la franja de abajo
    return { l: 14, r: innerWidth - 14, t: top, b: Math.max(top + 120, bottom) };
  }
  function mirarAro(dt) {
    tFlecha -= dt; if (tFlecha > 0) return; tFlecha = 0.15;
    const o = aroObjetivo(); vistaAro.hay = !!o;
    if (!o || bocadillo.classList.contains('pc-abierto') || introI >= 0 || pagAbierta) { vistaAro.flecha = false; flecha.style.display = 'none'; return; }
    camera.updateMatrixWorld(); const q = new THREE.Vector3(o.x, o.y, o.z).project(camera), detras = q.z > 1, Z = zonaLibre();
    let sx = (q.x + 1) / 2 * innerWidth, sy = (1 - q.y) / 2 * innerHeight; if (detras) { sx = innerWidth - sx; sy = innerHeight - sy; }
    const dentro = !detras && sx >= Z.l && sx <= Z.r && sy >= Z.t && sy <= Z.b;
    const cp = camera.position; let vis = 0; for (const [ax, az] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) if (!tapa(cp.x, cp.y, cp.z, o.x + ax, o.y + 0.08, o.z + az, 0.15)) vis++;
    const tapado = vis === 0;
    Object.assign(vistaAro, { dentro, tapado, x: sx, y: sy });
    if (dentro && !tapado) { vistaAro.flecha = false; flecha.style.display = 'none'; return; }
    /* flecha en el borde, en la dirección del aro (si está detrás de la cámara o tapado, hacia donde queda en el suelo) */
    const cx = (Z.l + Z.r) / 2, cy = (Z.t + Z.b) / 2; let dx = sx - cx, dy = sy - cy;
    if (tapado && dentro) {   // en pantalla pero detrás de algo: la flecha encima de donde está, apuntando hacia abajo
      const fx = clamp(sx, Z.l + 30, Z.r - 30), fy = clamp(sy - 46, Z.t + 30, Z.b - 30); flecha.style.display = 'flex'; flecha.style.transform = `translate(${fx.toFixed(1)}px,${fy.toFixed(1)}px)`; flecha.firstChild.style.transform = 'rotate(1.571rad)'; Object.assign(vistaAro, { flecha: true, fx, fy }); return;
    }
    if (Math.hypot(dx, dy) < 1) dy = -1;
    const m = 30, kx = dx ? ((dx > 0 ? Z.r - m : Z.l + m) - cx) / dx : Infinity, ky = dy ? ((dy > 0 ? Z.b - m : Z.t + m) - cy) / dy : Infinity, k = Math.min(Math.abs(kx), Math.abs(ky));
    const fx = clamp(cx + dx * k, Z.l + m, Z.r - m), fy = clamp(cy + dy * k, Z.t + m, Z.b - m);
    flecha.style.display = 'flex'; flecha.style.transform = `translate(${fx.toFixed(1)}px,${fy.toFixed(1)}px)`; flecha.firstChild.style.transform = `rotate(${Math.atan2(dy, dx).toFixed(3)}rad)`;
    Object.assign(vistaAro, { flecha: true, fx, fy });
  }
  function paso(dt, t) {
    estado.t = t;
    if (!estado.congelado) {
      // teclado
      const f = (teclas.KeyW || teclas.ArrowUp ? 1 : 0) - (teclas.KeyS || teclas.ArrowDown ? 1 : 0), s = (teclas.KeyD || teclas.ArrowRight ? 1 : 0) - (teclas.KeyA || teclas.ArrowLeft ? 1 : 0);
      if ((f || s) && !cam.mapa) { const a = cam.az + Math.PI; const dx = -Math.sin(cam.az) * f + Math.cos(cam.az) * s, dz = -Math.cos(cam.az) * f - Math.sin(cam.az) * s; estado.destino = { x: solon.x + dx * 3, z: solon.z + dz * 3 }; if (estado.hablando) cerrarDialogo(); void a; }
      if (estado.destino && !estado.hablando) {
        solon.vel = 0; const R = estado.ruta; while (R && R.length && Math.hypot(R[0][0] - solon.x, R[0][1] - solon.z) < 1) R.shift(); const w = R && R[0];   /* PN7f: por los caminos, si hace falta rodear */
        const llego = andarHacia(solon, w ? w[0] : estado.destino.x, w ? w[1] : estado.destino.z, dt, API.bloqueo ? 0 : 3.1 * VEL_EDAD[edadVis.etapa]);
        if (w) { solon.anda = true; if (llego) { if (solon.atasco) estado.ruta = null; else R.shift(); } }
        else { solon.anda = !llego; if (llego) { const dest = estado.destino; estado.destino = null; solon.anda = false; const q = estado.queHablar; estado.queHablar = null; if (q) llegarA(q, dest); else estado.sel = null; } }   /* PN7f: al llegar (o atascado) a por quien se tocó: habla, rodea o avisa */
      } else if (!estado.hablando) solon.anda = false;
      for (const p of gente) { if (p === solon || p.patrulla) continue; if (p.estatico || p.oculta || p === estado.hablando) { p.anda = false; continue; } if (estado.hablando === p) continue; pasear(p, dt); }
    }
    /* PN8 (CA48 · E12): fin de estación en el mundo. La cámara va de una parada a otra (lo que cambió), alta y girando despacio */
    if (cam.vuelo) { const V = cam.vuelo; V.tt += dt; const i = Math.min(V.paradas.length - 1, Math.floor(V.tt * 1000 / V.ms)), q = V.paradas[i];   // en tiempo de juego: cada parada se ve aunque vaya a tirones
      cam.foco = q; cam.az += dt * 0.07; if (V.i < 0) { cam.d = q.d; cam.el = q.el; } if (i !== V.i) { V.i = i; if (q.az !== undefined) cam.az = cam.az + difAng(q.az, cam.az) * 0.6; }
      cam.d += ((q.d || 15) - cam.d) * (1 - Math.exp(-dt * 1.2)); cam.el += ((q.el || 0.5) - cam.el) * (1 - Math.exp(-dt * 1.2)); }
    if (caida) pasoCaida(dt);
    if (cam.paseo) { const P = cam.paseo; if (!P.fija && !API.paseoPausa && !(caida && API.caidaAlto != null && caida.t >= API.caidaAlto)) P.tt += dt;   // PN10b (paseoPausa: para las pruebas): cada parada con su duración (s), lo que pasa al llegar (ini) y mientras (cada)
      let i = 0, t0 = 0; const dur = (q) => q.s || API.paseoS; while (i < P.par.length - 1 && P.tt >= t0 + dur(P.par[i])) { t0 += dur(P.par[i]); i++; } const q = P.par[i];
      cam.foco = q; if (P.i !== i) { P.i = i; cam.az = q.az; cam.d = q.d; cam.el = q.el; P.parada = q.nombre || ''; if (q.ini) q.ini(); } if (q.cada) q.cada(P.tt - t0, dt); if (!q.quieta) cam.az += dt * 0.05;
      if (P.tt >= t0 + dur(q) && i === P.par.length - 1 && !P.fija) { cam.paseo = null; cam.foco = null; P.sigue(); } }
    for (const m of axPrismas) m.rotation.y += dt * 0.25;
    if (cam.salto) pasoSalto(dt); else if (cam.relevo) pasoRelevo(dt); else if (cam.asam) pasoAsam(dt); else if (cam.sal) pasoSal(dt); pasoSalMundo(dt); pasoCrisisMundo(dt); pasoAnq(dt); if (!guaM && crearGua() && ultM) aplicarMotor();   // PN11: Salamina, la peste y la guerra   // PN9 (CA5): el relevo   // PN9 (CA4): el salto de años mueve la cámara
    // cámara de seguimiento
    const fo = cam.foco, objX = cam.mapa ? 2 : fo ? fo.x : cam.fija ? cam.tx : solon.x, objZ = cam.mapa ? -16 : fo ? fo.z : cam.fija ? cam.tz : solon.z;
    cam.tx = lerp(cam.tx, objX, 1 - Math.exp(-dt * (cam.mapa ? 5 : 8))); cam.tz = lerp(cam.tz, objZ, 1 - Math.exp(-dt * (cam.mapa ? 5 : 8)));
    cam.mapaT = lerp(cam.mapaT, cam.mapa ? 1 : 0, 1 - Math.exp(-dt * 4)); cam.hablaT = lerp(cam.hablaT || 0, cam.voy, 1 - Math.exp(-dt * 4));
    const hb = cam.hablaT || 0; const hor = innerWidth > innerHeight;   // en horizontal, la cámara más baja y más lejos
    if (solon.anda && !(g0 && g0.mov) && !cam.mapa && !hb0(hb)) cam.az += difAng(solon.yaw + Math.PI, cam.az) * (1 - Math.exp(-dt * 1.6));   // PN7: al andar, la cámara vuelve poco a poco detrás de él
    if (!cam.mapa && cam.mapaT < 0.05 && hb < 0.05 && !cam.foco) {   // PN7b: cámara al hombro siempre, libre de casas y mirando a quien busca la guía
      const arrastra = !!(g0 && g0.mov) || ratonDown, quieto = !arrastra && performance.now() - (cam.tocado || 0) > 2500;
      if (quieto && (solon.anda || guiaPaso)) { cam.el += (clamp(cam.el, 0.12, 0.42) - cam.el) * (1 - Math.exp(-dt * 2)); if (cam.d > 9) cam.d += (9 - cam.d) * (1 - Math.exp(-dt * 2)); }
      const ob = quieto && !solon.anda ? guiaMira() : null;
      if (ob && Math.hypot(ob.x - solon.x, ob.z - solon.z) < 45 && Math.hypot(ob.x - solon.x, ob.z - solon.z) > 0.5) cam.az += difAng(Math.atan2(solon.x - ob.x, solon.z - ob.z), cam.az) * (1 - Math.exp(-dt * 1.5));
      cam.tLibre = (cam.tLibre || 0) - dt;
      if (cam.tLibre <= 0 || cam.libre === undefined) { cam.tLibre = 0.25; cam.libre = buscarHombro(cam.az, cam.d, cam.el, arrastra); }
      if (cam.libre && (!arrastra || cam.libre.desvio)) cam.az += difAng(cam.libre.az, cam.az) * (1 - Math.exp(-dt * 7));
      cam.dk = lerp(cam.dk || 1, cam.libre ? cam.libre.dk : 0.45, 1 - Math.exp(-dt * 5));
    } else cam.dk = lerp(cam.dk || 1, 1, 1 - Math.exp(-dt * 5));
    let az = cam.az, el = hor ? cam.el * 0.8 : cam.el, d = (hor ? cam.d * 1.25 : cam.d) * (cam.dk || 1), tx = cam.tx, tz = cam.tz;
    { const k = (cam.hombro || 0) * (1 - hb) * (1 - cam.mapaT); tx += Math.cos(az) * k; tz -= Math.sin(az) * k; }   // PN7 (CA31): al hombro, Solón a la izquierda del centro
    if (hb > 0.001 && cam.hx !== undefined) { const da = Math.atan2(Math.sin(cam.hAz - az), Math.cos(cam.hAz - az)); az += da * hb; el = lerp(el, 0.1, hb); d = lerp(d, cam.hd || 5, hb); tx = lerp(tx, cam.hx, hb); tz = lerp(tz, cam.hz, hb); }
    const ty = Hp(tx, tz) + lerp(1.35, 1.3, hb) + (cam.dy || 0) + hb * (cam.hdy || 0);
    if (cam.mapaT > 0.002) {
      const ar = innerWidth / innerHeight, hh = Math.max(96 / 0.93, 78 / (0.93 * ar)), hm = Math.min(hh, 340);
      qpos.set(2, hm + 14, -16 + 0.001); camera.position.lerpVectors(new THREE.Vector3(tx + Math.sin(az) * Math.cos(el) * d, ty + Math.sin(el) * d, tz + Math.cos(az) * Math.cos(el) * d), qpos, sstep(0, 1, cam.mapaT));
      mirar.set(lerp(tx, 2, cam.mapaT), lerp(ty, 14, cam.mapaT), lerp(tz, -16, cam.mapaT)); camera.up.set(0, 1, 0).lerp(new THREE.Vector3(0, 0, -1), sstep(0.5, 1, cam.mapaT)).normalize(); camera.lookAt(mirar);
    } else {
      camera.position.set(tx + Math.sin(az) * Math.cos(el) * d, ty + Math.sin(el) * d, tz + Math.cos(az) * Math.cos(el) * d);
      /* PN7b: ya no se acerca y sube cuando hay una casa detrás (eso la dejaba cenital, PN7-ex-4): la busca libre buscarHombro() */
      const hs = H(camera.position.x, camera.position.z) + 1.5; if (camera.position.y < hs) camera.position.y = hs; camera.up.set(0, 1, 0); camera.lookAt(tx, ty, tz);
      /* PN12b: en un plano fijo de escena (asamblea, Salamina, guardia) se ocultan los toldos que quedan entre la cámara y el foco, o a menos de 6 m de ella; fuera de esos planos, todos a la vista */
      { const fijo = !!(cam.sal || cam.asam), cp = camera.position, df = Math.hypot(tx - cp.x, ty - cp.y, tz - cp.z); if (fijo) camera.updateMatrixWorld();
        for (const m of toldoMallas) { let ve = true; if (fijo) { const dm = Math.hypot(m.position.x - cp.x, m.position.z - cp.z); if (dm < 6) ve = false; else if (dm < df + 2) { vTol.copy(m.position).project(camera); if (vTol.z < 1 && Math.abs(vTol.x) < 1.4 && Math.abs(vTol.y) < 1.4) ve = false; } } if (m.visible !== ve) m.visible = ve; } }
    }
    camera.setViewOffset(innerWidth, innerHeight, hor ? -hb * innerWidth * 0.2 : 0, hb * innerHeight * (hor ? 0.14 : 0.34), innerWidth, innerHeight);
    sol.target.position.set(cam.mapa ? 2 : tx, 0, cam.mapa ? -16 : tz); sol.target.position.y = cam.mapa ? 10 : ty; sol.position.copy(sol.target.position).addScaledVector(SOLDIR, 110); sol.target.updateMatrixWorld();
    // anillo de Megacles y destino
    const my = H(megacles.x, megacles.z) + 0.1, pulso = 1 + 0.06 * Math.sin(t * 3), mm = cam.mapaT > 0.5 ? 2.6 : 1;
    aro.position.set(megacles.x, my, megacles.z); aro.scale.setScalar(pulso * mm); aro2.position.set(megacles.x, my + 0.01, megacles.z); aro2.scale.setScalar((1 + 0.12 * Math.sin(t * 3 + 1)) * mm); aro.visible = aro2.visible = false;
    if (marcaDestino.material.opacity > 0) { marcaDestino.material.opacity = Math.max(0, marcaDestino.material.opacity - dt * 0.7); marcaDestino.scale.setScalar(1 + (1 - marcaDestino.material.opacity) * 1.2); if (!estado.destino) marcaDestino.material.opacity = Math.max(0, marcaDestino.material.opacity - dt * 3); }
    secoU.value += (secoMeta - secoU.value) * (1 - Math.exp(-dt * 1.5));
    if (enfado) for (const p of corrillo) if (!p.gest && t >= (p.sgest || 0)) { p.gest = { tipo: 'brazos', t0: t, dur: 1.4 }; p.sgest = t + 1.8 + azar() * 1.6; }
    { const on = guiaPaso === 'a' && !!guiaPunto && !cam.mapa; aroSuelo.visible = on; if (on) { aroSuelo.position.set(guiaPunto.x, Hp(guiaPunto.x, guiaPunto.z) + 0.12, guiaPunto.z); aroSuelo.scale.setScalar(1.3 + 0.14 * Math.sin(t * 3.2)); } }
    for (const p of gente) if (p.voz) { const a = aroDe(p), on = (esperanIds.includes(p.voz) || p === guiaAro) && estado.hablando !== p && !cam.mapa && !cam.salto && !cam.asam && !cam.sal && !cam.paseo; a.visible = on; if (on) { const sa = sitioAro(p); a.position.set(sa.x, sa.y, sa.z); a.scale.setScalar((p === guiaAro ? 1.45 : 1) * (1 + 0.12 * Math.sin(t * 3.2 + p.fase))); } }
    { const s = estado.sel, on = !!s && !estado.hablando && !cam.mapa; aroSel.visible = aroCab.visible = on; if (on) { const sa = sitioAro(s), k = 1 + 0.15 * Math.sin(t * 5); aroSel.position.set(sa.x, sa.y + 0.03, sa.z); aroSel.scale.setScalar(k); aroCab.position.set(s.x, Hp(s.x, s.z) + (s.dy || 0) + 2.25, s.z); aroCab.quaternion.copy(camera.quaternion); aroCab.scale.setScalar(k * Math.max(1, camera.position.distanceTo(aroCab.position) / 8)); } }
    if (cam.plano && (solon.anda || !cam.foco)) cam.plano = false;
    if (cam.plano && cam.planoLimpio) { if ((planoT -= dt) <= 0) { planoT = 0.4; limpiarPlano(); } } else if (planoOcu.length || cam.planoLimpio) devolverPlano();   // PN12d   // PN12c: el plano de escena acaba al andar
    { const ocu = !!cam.plano || cam.mapa || bocadillo.classList.contains('pc-abierto') || !!guiaPaso || introI >= 0 || !!cam.vuelo || !!cam.salto || !!cam.asam || !!cam.sal || !!cam.paseo; if (ocu !== avOculto) { avOculto = ocu; $('avisos').style.display = ocu || !avisosL.length ? 'none' : ''; if (ocu) $('frase').style.opacity = 0; } }
    dtG = dt; guiaTick(); mirarAro(dt); actualizarHumo(t, dt); pintarGente(t); aguaMat.uniforms.uT.value = t;
    // rótulos
    if (cam.mapaT > 0.9) {
      const col = [], tope = $('linea').getBoundingClientRect().bottom + 6;   // PN9 (CA32): ningún rótulo sube a la línea de arriba (de pie ni tumbado)
      for (const [id, l] of Object.entries(LUG)) { const [x, y, ok] = proyectar(new THREE.Vector3(l.x, H(l.x, l.z) + (id === 'agora' ? 0 : 4), l.z)); const r = rots[id], mw = (r.offsetWidth || 90) / 2 + 4; col.push({ r, mw, x: clamp(x, mw, innerWidth - mw), y: clamp(y, Math.max(innerWidth > innerHeight ? 78 : 96, tope + (r.offsetHeight || 30)), innerHeight - 8), ok }); }
      col.sort((a, b) => a.y - b.y);                                  // empuje vertical: el que pisa a otro más arriba baja debajo de él
      for (let i = 1; i < col.length; i++) for (let j = 0; j < i; j++) if (Math.abs(col[i].x - col[j].x) < col[i].mw + col[j].mw && Math.abs(col[i].y - col[j].y) < 36) col[i].y = col[j].y + 36;
      for (const c of col) { c.r.style.transform = `translate(${c.x.toFixed(1)}px,${Math.min(c.y, innerHeight - 6).toFixed(1)}px) translate(-50%,-100%)`; c.r.style.visibility = c.ok ? 'visible' : 'hidden'; }
      rotMeg.style.display = 'none'; }
    else { const [x, y, ok] = proyectar(posGente(megacles, 1.75)); rotMeg.style.display = 'none'; rotMeg.style.transform = `translate(${clamp(x, 52, innerWidth - 52).toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; for (const r of Object.values(rots)) r.style.display = 'none'; if (cam.mapaT > 0.1) for (const r of Object.values(rots)) r.style.display = 'block', r.style.visibility = 'hidden'; }
  }

  /* ---------------- las estaciones, las leyes y el motor ---------------- */
  const LUCES = {   // estación -> luz (invierno más fría y baja, otoño dorada, verano fuerte)
    primavera: { sol: 0xfff0d0, is: 2.7, hemi: 1.25, hc: 0xdcecff, dir: [-0.55, 0.78, 0.42], niebla: 0xd6e6ee, gris: 0 },
    verano: { sol: 0xfff7e2, is: 3.3, hemi: 1.3, hc: 0xe6f2ff, dir: [-0.35, 0.95, 0.3], niebla: 0xdfeaee, gris: 0 },
    otono: { sol: 0xffc47a, is: 2.5, hemi: 1.1, hc: 0xf0d6b0, dir: [-0.8, 0.5, 0.4], niebla: 0xe6d3b0, gris: 0.12 },
    invierno: { sol: 0xbfd4f0, is: 1.6, hemi: 0.95, hc: 0xb4c8e6, dir: [-0.6, 0.28, 0.5], niebla: 0xb9c6d2, gris: 0.55 },
  };
  function luz(est) {
    const k = String(est || 'primavera').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(), l = LUCES[k] || LUCES.primavera;
    sol.color.set(l.sol); sol.intensity = l.is; hemi.intensity = l.hemi; hemi.color.set(l.hc); SOLDIR.set(l.dir[0], l.dir[1], l.dir[2]).normalize();
    scene.fog.color.set(l.niebla); cieloMat.uniforms.uGris.value = l.gris; cieloMat.uniforms.uSol.value.copy(SOLDIR); aguaMat.uniforms.uSol.value.copy(SOLDIR);
  }
  /* PN10c (E10 · CA16 · CA23): las piedras se tumban y se hunden cuando sale la seisáchtheia; un barco con rescatados; las leyes en el ágora */
  const horoiBase = [], campesinos = [], rescatados = []; let caida = null, barcoRes = null, axFirma = '';
  const axGrupo = new THREE.Group(); scene.add(axGrupo);
  const matMad = new THREE.MeshLambertMaterial({ color: 0x7a4e2c }), matTabla = new THREE.MeshLambertMaterial({ color: 0xc89a62 }), matPiedra = new THREE.MeshLambertMaterial({ color: 0xd6cfbf });
  function caja(g, mat, w, h, d, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; }
  /* PN10b (CA23): el axon se lee como ley: prisma de madera clara sobre su eje, con renglones de letras griegas arcaicas grabadas
     (bustrofedon: un renglón a la derecha, el siguiente al revés). Textura hecha por código; gira despacio. Fuente: Plutarco, Solón 25.1
     (las leyes en axones de madera que giraban en sus marcos); Aristóteles, Const. Aten. 7.1. Las letras son de adorno (no es un texto real). */
  let texAxon = null; const axPrismas = [];
  function texturaAxon() { if (texAxon || typeof document === 'undefined') return texAxon; const W = 256, Hc = 384, c = document.createElement('canvas'); c.width = W; c.height = Hc; const x = c.getContext('2d');
    x.fillStyle = '#d9b47c'; x.fillRect(0, 0, W, Hc); let r = 11; const az = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 46; i++) { x.strokeStyle = `rgba(${120 + az() * 30 | 0},${78 + az() * 20 | 0},40,${0.12 + az() * 0.18})`; x.lineWidth = 1 + az() * 2; x.beginPath(); const y0 = az() * Hc; x.moveTo(0, y0); for (let u = 0; u <= W; u += 32) x.lineTo(u, y0 + Math.sin(u * 0.03 + i) * 3); x.stroke(); }
    x.strokeStyle = 'rgba(70,40,18,.7)'; x.lineWidth = 6; x.strokeRect(3, 3, W - 6, Hc - 6);
    const L = 'ΑΒΓΔΕϜΖΗΘΙΚΛΜΝΟΠϘΡΣΤΥΦΧ'; x.font = 'bold 27px serif'; x.textBaseline = 'middle';
    for (let f = 0; f < 10; f++) { const y = 26 + f * 35; let t = ''; for (let k = 0; k < 11; k++) t += L[az() * L.length | 0]; x.save(); if (f % 2) { x.translate(W, 0); x.scale(-1, 1); }
      x.fillStyle = 'rgba(255,236,190,.55)'; x.fillText(t, 15, y + 1.5); x.fillStyle = '#3a200c'; x.fillText(t, 14, y); x.restore();
      x.strokeStyle = 'rgba(90,55,25,.35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(10, y + 17); x.lineTo(W - 10, y + 17); x.stroke(); }
    texAxon = new THREE.CanvasTexture(c); if ('colorSpace' in texAxon) texAxon.colorSpace = THREE.SRGBColorSpace; texAxon.anisotropy = 4; return texAxon; }
  function ponerSenales(ss) {   // una por ley, en fila al fondo del ágora: axon (prisma de madera con letras, sobre su eje) o estela (losa de piedra). Las derogadas se quitan
    const v = ss.filter((q) => !q.derogada), f = v.map((q) => q.ley + ':' + q.tipo).join(); if (f === axFirma) return; axFirma = f; axGrupo.clear(); axPrismas.length = 0;
    v.forEach((q, i) => { const x = LUG.agora.x - 3 + i * 1.6, z = LUG.agora.z + 7.2, g = new THREE.Group(); g.userData.tipo = q.tipo; g.position.set(x, H(x, z), z);
      if (q.tipo === 'estela') { caja(g, matPiedra, 0.9, 0.16, 0.45, 0, 0.08, 0); caja(g, matPiedra, 0.62, 1.7, 0.18, 0, 1.0, 0); }
      else { caja(g, matMad, 1.1, 0.14, 0.7, 0, 0.07, 0); caja(g, matMad, 0.12, 1.95, 0.12, -0.5, 1.0, 0); caja(g, matMad, 0.12, 1.95, 0.12, 0.5, 1.0, 0); caja(g, matMad, 1.2, 0.12, 0.16, 0, 1.98, 0);
        caja(g, matMad, 0.05, 1.7, 0.05, 0, 1.05, 0);   // el eje
        const t = texturaAxon(), mL = t ? new THREE.MeshLambertMaterial({ map: t }) : matTabla, pr = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.3, 0.66), [mL, mL, matTabla, matTabla, mL, mL]);
        pr.position.set(0, 1.05, 0); pr.rotation.y = i * 0.5; pr.castShadow = true; pr.receiveShadow = true; g.add(pr); axPrismas.push(pr); }
      axGrupo.add(g); });
  }
  function iniciarCaida(retardo = 0) { caida = { t: -retardo }; horoi.visible = true; for (const p of campesinos) { p.oculta = false; p.x = p.x0; p.z = p.z0; } }
  const qX = new THREE.Quaternion(), ejeX = new THREE.Vector3(1, 0, 0), mC = new THREE.Matrix4(), vC = new THREE.Vector3(), qC = new THREE.Quaternion();
  function pasoCaida(dt) {   // cada piedra se tumba hacia fuera, empujada (1,6 s), y luego se hunde (1,8 s), una tras otra; al final, ninguna
    const C = caida; if (!API.paseoPausa && (API.caidaAlto == null || C.t < API.caidaAlto)) C.t += dt; const fin = C.t >= API.caidaS;
    horoiBase.forEach((b, i) => { const u = sstep(0, 1, (C.t - 0.6 - i * 0.1) / 1.6), w = sstep(0, 1, (C.t - 2.4 - i * 0.06) / 1.8), cae = b.cae || [0, 1];
      qC.copy(qX.setFromAxisAngle(ejeX.set(cae[1], 0, -cae[0]), fin ? 0 : u * 1.45)).multiply(b.q); vC.copy(b.p); if (!fin) { vC.y -= u * 0.3 + w * 1.2; vC.x += cae[0] * u * 0.35; vC.z += cae[1] * u * 0.35; } horoi.setMatrixAt(i, mC.compose(vC, qC, b.s)); });
    horoi.instanceMatrix.needsUpdate = true;
    for (const p of campesinos) { const i = p.hi, u = sstep(0, 1, (C.t - 0.6 - i * 0.1) / 1.6);   // PN10c: manos en el canto, se inclinan al empujar, la piedra se va y se enderezan; los pies, quietos
      p.x = p.x0; p.z = p.z0; p.inclina = 0.3 + 0.22 * sstep(0, 0.55, u) - 0.45 * sstep(0.7, 1, u) + (u > 0 && u < 0.6 ? 0.03 * Math.sin(C.t * 9 + i) : 0);
      for (const a of p.brazos || []) pose(a, 1 - 0.8 * sstep(0.7, 1, u)); }
    if (fin) { caida = null; horoi.visible = false; for (const p of campesinos) p.oculta = true; }
  }
  /* PN10b (CA16): elige el giro de la cámara con menos casas entre ella y las piedras (raycast contra los sólidos) */
  function azLibre(fx, fz, d, el, pts, az0) { const hor = innerWidth > innerHeight, e = hor ? el * 0.8 : el, dd = hor ? d * 1.25 : d, ty = Hp(fx, fz) + 1.35 + (cam.dy || 0), cp = camera.clone(), v = new THREE.Vector3(); let mejor = az0, mp = -1;
    for (let k = 0; k < 49; k++) { const az = az0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.13; cp.position.set(fx + Math.sin(az) * Math.cos(e) * dd, ty + Math.sin(e) * dd, fz + Math.cos(az) * Math.cos(e) * dd); cp.lookAt(fx, ty, fz); cp.updateMatrixWorld(); let libres = 0;
      for (const p of pts) { v.set(p.x, p.y, p.z).project(cp); if (!(v.z < 1 && Math.abs(v.x) < 0.85 && Math.abs(v.y) < 0.85)) continue; vD.set(p.x, p.y, p.z).sub(cp.position); const dist = vD.length(); rc.set(vO.copy(cp.position), vD.normalize()); rc.near = 0; rc.far = Math.max(0.1, dist - 0.4); if (!rc.intersectObjects(solidos, true).length) libres++; }
      if (libres > mp) { mp = libres; mejor = az; if (libres === pts.length) break; } }
    return mejor; }
  /* qué se ve de verdad: cuántos puntos caen en el cuadro y cuántos de esos tapa una casa */
  function enCuadro(pts) { camera.updateMatrixWorld(); const v = new THREE.Vector3(); let dentro = 0, tapados = 0;
    for (const p of pts) { v.set(p.x, p.y, p.z).project(camera); if (!(v.z < 1 && Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.95)) continue; dentro++; vD.set(p.x, p.y, p.z).sub(camera.position); const dist = vD.length();
      rc.set(vO.copy(camera.position), vD.normalize()); rc.near = 0; rc.far = Math.max(0.1, dist - 0.4); if (rc.intersectObjects(solidos, true).length) tapados++; }
    return { total: pts.length, dentro, tapados }; }
  const ptsHoroi = () => campesinos.map((p) => horoiBase[p.hi]).filter(Boolean).map((b) => ({ x: b.p.x, y: b.p.y + 0.1, z: b.p.z }));
  const ptsSenales = () => axGrupo.children.map((g) => ({ x: g.position.x, y: g.position.y + 1.1, z: g.position.z }));
  let tDil = 0;
  function rotuloPaseo(t) { const e = $('paseo-rot'); if (e) { e.textContent = t || ''; e.hidden = !t; } }
  /* PN10b: el horos es una estela algo irregular: más estrecha arriba, canto redondeado, 1,4 m (0,1 bajo tierra). Textura por código:
     piedra gris cálida con manchas y tres renglones grabados, «ὅρος χωρίου πεπραμένου» (mojón de tierra empeñada; fórmula de los horoi áticos) */
  function geoHoros() {
    const s = new THREE.Shape(), wb = 0.23, wt = 0.17, y0 = -0.7, yh = 0.52; s.moveTo(-wb, y0); s.lineTo(wb, y0); s.lineTo(wt + 0.01, yh);
    s.quadraticCurveTo(wt, 0.7, 0.01, 0.71); s.quadraticCurveTo(-wt - 0.01, 0.69, -wt, yh - 0.02); s.lineTo(-wb, y0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -0.07);
    const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = Math.sin(y * 9.1) * 0.008 + Math.sin(y * 23.7 + 1) * 0.004; P.setX(i, P.getX(i) * (1 + k * 3)); P.setZ(i, P.getZ(i) + Math.sin(y * 5.3) * 0.006); }
    const U = g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, (U.getX(i) + wb) / (2 * wb), (U.getY(i) - y0) / 1.42);
    g.computeVertexNormals(); return g;
  }
  function texHoros() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 384; const x = c.getContext('2d'); x.fillStyle = '#a49c8c'; x.fillRect(0, 0, 128, 384);
    let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 260; i++) { const v = 130 + r() * 50 | 0; x.fillStyle = 'rgba(' + (v + 8) + ',' + v + ',' + (v - 14) + ',' + (0.12 + r() * 0.2).toFixed(2) + ')'; x.beginPath(); x.arc(r() * 128, r() * 384, 2 + r() * 9, 0, 7); x.fill(); }
    for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(70,64,52,' + (0.1 + r() * 0.15).toFixed(2) + ')'; x.beginPath(); x.arc(r() * 128, r() * 384, 1 + r() * 4, 0, 7); x.fill(); }
    x.textAlign = 'center'; x.textBaseline = 'middle';
    [['ὅρος', 30, 110], ['χωρίου', 21, 150], ['πεπραμένου', 15, 184]].forEach(([t, f, y]) => { x.font = 'bold ' + f + 'px serif'; x.fillStyle = 'rgba(225,218,200,0.55)'; x.fillText(t, 65, y + 1.5); x.fillStyle = 'rgba(48,42,34,0.85)'; x.fillText(t, 64, y); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  /* piedras de deuda (horoi): estelas pequeñas de piedra en los campos mientras la seisactia no esté en pie */
  const horoi = new THREE.InstancedMesh(geoHoros(), new THREE.MeshLambertMaterial({ map: texHoros() }), 16);   // PN10b: estela de 1,4 m con «ὅρος» grabado (antes, caja lisa)
  { let n = 0; for (const c of CAMPOS) for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1], [-0.5, 1], [0.5, -1]]) {
      const dx = u * (c.w / 2 - 0.5), dz = v * (c.h / 2 - 0.5), co = Math.cos(c.r), si = Math.sin(c.r), x = c.x + dx * co - dz * si, z = c.z + dx * si + dz * co;
      horoi.setMatrixAt(n++, new THREE.Matrix4().compose(new THREE.Vector3(x, H(x, z) + 0.6, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.05 * (n % 3 - 1), azar() * 6, 0.07 * (n % 2 ? 1 : -1))), new THREE.Vector3(1, 1, 1))); }
    { const f = Math.atan2(UMBRAL.x - TIMON.x, UMBRAL.z - TIMON.z), x = TIMON.x - Math.sin(f) * 0.9 + Math.cos(f) * 0.55, z = TIMON.z - Math.cos(f) * 0.9 - Math.sin(f) * 0.55; horoi.setMatrixAt(n++, new THREE.Matrix4().compose(new THREE.Vector3(x, H(x, z) + 0.6, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.04, 0.5, -0.06)), new THREE.Vector3(1.15, 1.15, 1.15))); }   // PN7: la piedra de deuda de Timón
    for (let i = 0; i < n; i++) { const m = new THREE.Matrix4(); horoi.getMatrixAt(i, m); const b = { p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3() }; m.decompose(b.p, b.q, b.s); horoiBase.push(b); }
    horoi.count = n; horoi.castShadow = true; horoi.receiveShadow = true; horoi.frustumCulled = false; scene.add(horoi); }
  const generoGrupos = [], cargaGrupos = [], plataGrupos = [], barcos = []; let nExtra = 0, varadosAhora = false;
  function colocarBarcos(varados) {
    varadosAhora = varados;
    for (const b of barcos) { b.obj.visible = !b.ex || b.ex <= nExtra; const p = varados ? b.a : b.m, y = varados ? H(p.x, p.z) + 0.5 : p.y; b.obj.position.set(p.x, y, p.z); b.obj.rotation.set(0, p.yaw, 0); b.obj.scale.setScalar(p.k); }
  }
  let enfado = false, avOculto = false, avisosL = [], tFrase = 0;
  const FOCOS = { campos: { x: CAMPOS[0].x, z: CAMPOS[0].z }, agora: { x: LUG.agora.x, z: LUG.agora.z + 8 }, nobles: { x: MEG.x, z: MEG.z + 2 }, muelle: { x: -3, z: 38 }, asamblea: { x: LUG.asamblea.x, z: LUG.asamblea.z + 4 }, santuario: { x: LUG.santuario.x, z: LUG.santuario.z + 6 }, casa: { x: LUG.casa.x, z: LUG.casa.z + 4 }, puerta: { x: LUG.puerta.x, z: LUG.puerta.z + 3 } };
  const CRISIS_AV = { hambre: ['Hay hambre', 'El grano se acaba.', 'campos'], deudas: ['Deudas en los campos', 'Los campesinos pierden sus tierras por deudas.', 'campos'], revuelta: ['El pueblo se revuelve', 'La gente se amotina en el ágora.', 'agora'], guerra: ['Amenaza de guerra', 'Se acerca una guerra.', 'puerta'], peste: ['Hay peste', 'La peste corre por la ciudad.', 'santuario'] };
  const AV_DERROTA = { d1: ['Te amenaza el destierro', 'Quieren desterrarte por ostracismo.', 'agora'], d8: ['Te llevan a juicio', 'Te citan ante el tribunal.', 'asamblea'], d2: ['Hay puñales entre los nobles', 'Tu guardia murmura: alguien prepara un golpe.', 'nobles'], d7: ['Sin plata', 'La plata se acaba y los remeros no cobran.', 'muelle'], d10: ['La flota se pierde', 'Media flota se ha perdido.', 'muelle'], d11: ['Falta un heredero', 'Envejeces y nadie podrá sucederte.', 'casa'] };
  /* con quién hablar: los interlocutores cuyas acciones resuelven el aviso (por salidas o por crisis) */
  const DONDE = { campos: 'los campos', agora: 'el ágora', nobles: 'las casas nobles', muelle: 'el puerto', asamblea: 'la asamblea', santuario: 'el santuario', casa: 'tu casa', puerta: 'la puerta' };
  const conArticulo = (n) => /^Tu /.test(n) ? n.charAt(0).toLowerCase() + n.slice(1) : /^(Megacles|Timón)$/.test(n) ? n : 'el ' + n.charAt(0).toLowerCase() + n.slice(1);   /* «el armador del Falero», «tu esposa», «Megacles» */
  function conQuien(M, ids) {
    const G = globalThis.POLITEIA_MOTOR, V = voces(), mapa = (V && V.LUGAR_MOTOR) || {}, vs = [];
    try { for (const a of G.acciones(M)) if (ids.some((i) => i === a.id || (i.endsWith('*') && a.id.startsWith(i.slice(0, -1))))) { const v = mapa[a.lugar] || a.lugar, n0 = V && V.LUGARES[v] && V.LUGARES[v].nombre, n = n0 && conArticulo(n0); if (n && !vs.includes(n)) vs.push(n); } } catch (e) { /* sin motor */ }
    return vs.slice(0, 2);
  }
  function construirAvisos(M, r, hambre, sal) {
    const L = [], ya = new Set(), poner1 = (txt, frase, foco, ids) => { if (ya.has(txt)) return; ya.add(txt); const q = conQuien(M, ids || []); L.push({ txt, frase: frase + (q.length ? ' Habla con ' + q.join(' o con ') + '.' : ' Ve ' + ((DONDE[foco] || '').startsWith('el ') ? 'al ' + DONDE[foco].slice(3) : 'a ' + (DONDE[foco] || 'la ciudad')) + '.'), foco }); };
    for (const a of r.amenazas) { const s0 = a.salidas[0] || '', tipo = s0.startsWith('atender_') ? s0.split(':')[1] : null, d = tipo && CRISIS_AV[tipo] || AV_DERROTA[a.derrota] || [a.texto, a.texto, 'agora']; poner1(d[0], d[1], d[2], a.salidas); }
    for (const c of r.crisis.slice().sort((a, b) => b.nivel - a.nivel)) { const d = CRISIS_AV[c.tipo]; if (d) poner1(d[0], d[1], d[2], ['atender_a:' + c.tipo, 'atender_b:' + c.tipo]); }
    if (hambre) poner1('Hay hambre', 'El grano se acaba.', 'campos', ['atender_a:hambre', 'atender_b:hambre']);
    if (fria(M)) poner1('La Costa te da la espalda', 'La Costa ya no te apoya.', 'nobles', ['favor_costa']);
    if ((M.ciudad.plata ?? 0) < 10) poner1('Sin plata', 'La plata se acaba.', 'muelle', ['gravar', 'prestamo']);
    return L.slice(0, 3);
  }
  function quitarFoco() { clearTimeout(tFrase); cam.foco = null; $('frase').style.opacity = 0; }
  function tocarAviso(i) {
    const a = avisosL[i]; if (!a) return false; clearTimeout(tFrase); cerrarDialogo(); cam.foco = FOCOS[a.foco] || FOCOS.agora; if (cam.mapa) ponerMapa(false);
    const fr = $('frase'); fr.textContent = a.frase; fr.style.opacity = 1; tFrase = setTimeout(quitarFoco, 6000); return true;
  }
  function pintarAvisos() {
    const c = $('avisos'); if (!c) return; c.innerHTML = ''; avOculto = false; c.style.display = avisosL.length ? '' : 'none';
    avisosL.forEach((a, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = a.txt; b.addEventListener('click', () => tocarAviso(i)); c.appendChild(b); });
  }
  /* PN7 (CA2): la línea de arriba dice estación, año, quién eres, tu edad y los ratos que quedan, un sol por rato.
     «Primavera · 594 a.C. · Solón, 40 · ☀☀☀☀ 4 ratos». De pie, los ratos van en una segunda línea. */
  let lineaFija = null;
  function lineaTxt(r, ratos) {
    const est = r.estacion || 'primavera', n = Math.max(0, ratos == null ? (r.ratos ?? 4) : ratos);
    return [est.charAt(0).toUpperCase() + est.slice(1) + ' · ' + Math.abs(r.anio) + ' a.C. · ' + r.gobernante + ', ' + r.edad, (n ? '☀'.repeat(n) + ' ' : '') + n + (n === 1 ? ' rato' : ' ratos')];
  }
  function pintaLinea(l) {
    LINEA = l[1] ? l[0] + ' · ' + l[1] : l[0]; const n = l[1].replace(/[^☀]/g, '').length, el = $('linea');
    el.innerHTML = '<span class="pc-l1">' + html(l[0]) + '</span>' + (l[1] ? '<span class="pc-lsep"> · </span>' : '') + '<span class="pc-l2"><i>' + '☀'.repeat(n) + '</i>' + html(l[1].slice(n)) + '</span>';
    el.setAttribute('aria-label', LINEA);
  }
  function aplicarMotor(M) {
    if (M) ultM = M; M = ultM; const G = globalThis.POLITEIA_MOTOR; if (!M || !G) return;
    const r = G.resumen(M), est = r.estacion || 'primavera';
    pintaLinea(lineaFija || lineaTxt(r));
    const pend = relevoPendiente(r); if (solon && !cam.relevo && !pend && r.gobernante && r.gobernante !== solon.nombre) cambiarFigura(r.gobernante);   // al cargar una partida: la figura del que gobierna (en juego, el cambio lo cuenta la escena del relevo)
    luz(est); ponEdad(cam.relevo ? cam.relevo.rv.a.edad : pend ? r.relevo.de.edad : r.edad); edadMegacles(r.anio); if (obras.length && !cam.salto) obrasPorAnio(r.anio);   // PN9: canas y bastón según la edad; casas y templo según el año
    const cu = M.ciudad, hambre = cu.grano < 20 || M.crisis.some((c) => c.tipo === 'hambre');
    nExtra = Math.min(3, Math.floor((cu.naves || 0) / 25));            // naves: un barco más en el muelle cada 25
    colocarBarcos(est === 'invierno');                                  // el puerto cierra en invierno: los barcos, varados en la arena
    for (const g of generoGrupos) g.visible = !hambre;                  // hambre: los puestos del ágora, sin género
    const nv = clamp(Math.round(2 + cu.concordia / 100 * 6), 2, 8); vecinosNP.forEach((p, i) => { p.oculta = i >= nv; });   // concordia: más o menos vecinos en el ágora
    if (megacles && estado.hablando !== megacles) megacles.yaw = fria(M) ? Math.atan2(MEG.x - LUG.agora.x, MEG.z - LUG.agora.z) : 0.2;   // sin apoyo de la Costa, Megacles te da la espalda
    const mu = r.mundo || {}, fuera = mu.horoi === 'arrancados' || !!(r.leyes && r.leyes.seisactia === 'en_pie');   // PN10c: los horoi según el mundo del motor (también con el reparto)
    if (!caida) horoi.visible = !fuera; if (barcoRes) barcoRes.visible = !!mu.rescatados; for (const p of rescatados) p.oculta = !mu.rescatados; ponerSenales(mu.senales || []); salMundoDe(mu); crisisMundoDe(r); timonDeVuelta(r); anqMundoDe(r); guaMundoDe(r);   // PN11: Salamina en la bahía
    /* más estado en el mundo */
    secoMeta = hambre ? 1 : 0; humos.forEach((h, i) => { h.off = hambre && i % 2 === 1; });
    const plata = cu.plata ?? r.plata ?? 0; for (const g of cargaGrupos) g.visible = plata >= 0; for (const g of plataGrupos) g.visible = plata >= 60;
    enfado = r.bandos.some((b) => b.apoyo < 30) || r.crisis.some((c) => c.tipo === 'revuelta'); for (const p of corrillo) { p.oculta = !enfado; if (!enfado) p.gest = null; }
    const sal = new Set(); for (const a of r.amenazas) for (const x of a.salidas) sal.add(x);
    esperanIds = []; if (r.amenazas.length || r.crisis.length) { const ids = new Set(); for (const p of gente) if (p.voz) ids.add(p.voz); for (const v of ids) { let acs = []; try { acs = accionesLugar(v); } catch (e) { acs = []; } if (acs.some((a) => a.id.startsWith('atender_') || sal.has(a.id))) esperanIds.push(v); } }
    avisosL = construirAvisos(M, r, hambre, sal); pintarAvisos();
    if (!ini || ini.M !== M || ini.paso !== M.paso) ini = { M, paso: M.paso, r: JSON.parse(JSON.stringify(r)) };
    // Pendiente (RD11): obras / leyes / casa -> casas nuevas, estatuas, otra fachada en las casas nobles.
  }

  /* ---------------- PN5·E3: guía de la primera estación, qué cambió y páginas de cierre ---------------- */
  let guiaT0 = 0, guiaQuieto = 0, guiaCerca = 0, dtG = 0, guiaCam0 = null, guiaPunto = null, guiaOk = false, guiaPaso = null, guiaAro = null, guiaObj = null, guiaRot = null, ini = null, tCambio = 0, cambioTxt = '', pagAbierta = false, guiaPuesto = null, pagFns = {};
  const MARCA = 'aqvila-politeia-guia-v1';
  const marcaVista = () => { try { return !!localStorage.getItem(MARCA); } catch (e) { return false; } };
  const marcarVista = () => { try { localStorage.setItem(MARCA, '1'); } catch (e) { /* sin almacenamiento */ } };
  const guiaDe = (v) => gente.find((p) => p.voz === v) || null;
  /* PN7: la guía lleva a Timón (paso b), a Megacles por el mapa (c, d, e), al heraldo de la Asamblea (f) y de vuelta a casa (g) */
  const GUIA_TXT = { a: 'Toca el suelo junto al aro dorado para andar', b: 'Toca a Timón para hablar con él', c: 'Megacles te espera en su casa. Toca el mapa', e: 'Toca a Megacles para hablar con él', f: 'El heraldo te espera en la Asamblea. Ve andando o por el mapa' };
  function guiaTexto() {
    if (!guiaPaso) return ''; if (guiaPaso === 'd') return cam.mapa ? 'Toca «Casas nobles»' : 'Abre el mapa y toca «Casas nobles»';
    if (guiaPaso === 'g') return 'Vuelve a casa y habla con tu esposa para cerrar ' + (ultM && ultM.estacion === 'primavera' ? 'la primavera' : 'la estación');
    return GUIA_TXT[guiaPaso] || '';
  }
  function rotEspera() { for (const [id, b] of Object.entries(rots)) b.classList.toggle('pc-espera', guiaPaso ? id === guiaRot : id === 'agora'); }
  function guiaVa(n) {
    guiaPaso = n; guiaT0 = estado.t; guiaQuieto = 0; guiaCerca = 0; guiaAro = n === 'b' ? guiaObj : n === 'e' ? guiaDe('nobles') : n === 'f' ? guiaDe('asamblea') : n === 'g' ? guiaDe('casa') : null;
    guiaRot = n === 'd' ? 'nobles' : n === 'f' ? 'asamblea' : n === 'g' ? 'casa' : null; rotEspera(); $('mapa').classList.toggle('pc-pulsa', n === 'c');
  }
  function guiaHabla(p) {   // al abrir una conversación
    if ((guiaPaso === 'a' || guiaPaso === 'b') && p.voz && (p === guiaObj || p.voz === 'puerta')) guiaVa('c');   // PN7c: una vecina no salta la guía
    else if ((guiaPaso === 'c' || guiaPaso === 'd' || guiaPaso === 'e') && p.voz === 'nobles') guiaVa('f');
  }
  function guiaDecide(id) {   // tras una decisión en el lugar id
    if (!guiaPaso || guiaPaso === 'g') return;
    if (id === 'asamblea') guiaVa('g'); else if (id === 'nobles' && 'abcde'.includes(guiaPaso)) guiaVa('f');
  }
  /* punto libre para el aro del paso a: entre 2,5 y 6 m de Solón, que proyecte entre el 27 % y el 68 % de la altura y 20-80 % del ancho; gusta lejos y hacia el interlocutor que espera */
  const guiaPuntua = (x, z) => { const q = aPantalla(x, z); return Math.abs(q[1] / innerHeight - 0.47) + Math.abs(q[0] / innerWidth - 0.5) * 0.5; };
  function guiaElegir(obj) {
    camera.updateMatrixWorld(); const a0 = Math.atan2(obj.x - solon.x, obj.z - solon.z); let mejor = null, mp = Infinity, rescate = null, rp = Infinity;
    /* PN7b: primero, un sitio a 2,6-3,2 m de quien espera, de cara a él y a la vista (al llegar, te habla); que obligue a andar al menos 2,4 m */
    if (obj && Math.hypot(obj.x - solon.x, obj.z - solon.z) < 14) {
      const b0 = Math.atan2(solon.x - obj.x, solon.z - obj.z), cp = camera.position;
      for (const r of [2.9, 2.6, 3.2]) for (let k = 0; k < 15; k++) {
        const a = b0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.2, x = obj.x + Math.sin(a) * r, z = obj.z + Math.cos(a) * r;
        if (Math.hypot(x - solon.x, z - solon.z) < 2.4 || H(x, z) < 1.2 || pend(x, z) > 0.62 || obst.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 0.5)) continue;
        const q = aPantalla(x, z), f = q[1] / innerHeight, w = q[0] / innerWidth; if (f < 0.27 || f > 0.68 || w < 0.15 || w > 0.85) continue;
        if (tapa(cp.x, cp.y, cp.z, x, Hp(x, z) + 0.15, z, 0.15)) continue;
        return { x, z };
      }
    }
    for (const r of [6, 5.5, 5, 4.5, 4, 3.5, 3, 2.5]) for (let k = 0; k < 36; k++) {
      const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.17, x = solon.x + Math.sin(a) * r, z = solon.z + Math.cos(a) * r;
      if (H(x, z) < 1.2 || pend(x, z) > 0.62 || obst.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 0.5) || Math.hypot(x - TIMON.x, z - TIMON.z) < 1.6) continue;   // PN7: junto a casa también vale (la cámara va al hombro)
      const q = aPantalla(x, z), f = q[1] / innerHeight, w = q[0] / innerWidth, sc = Math.ceil(k / 2) * 0.17 * 2 + (6 - r) * 0.3;
      if (f >= 0.27 && f <= 0.68 && w >= 0.2 && w <= 0.8 && sc < mp) { mp = sc; mejor = { x, z }; }
      const pu = guiaPuntua(x, z); if (pu < rp) { rp = pu; rescate = { x, z }; }
    }
    return mejor || rescate || { x: solon.x, z: solon.z + 3 };
  }
  function guiaIniciar() {
    if (!ultM || ultM.paso !== 0 || ultM.fin || marcaVista() || !solon) return;
    let mejor = megacles, md = Infinity; for (const p of gente) if (p.voz && esperanIds.includes(p.voz)) { const d = Math.hypot(p.x - solon.x, p.z - solon.z); if (d < md) { md = d; mejor = p; } }
    guiaObj = guiaDe('puerta') || mejor; $('saltar').hidden = false; pista.textContent = ''; pista.style.display = 'none'; guiaVa('a');
    guiaPunto = { x: solon.x, z: solon.z + 3 }; guiaOk = false;   /* PN7: la cámara sigue al hombro (antes subía casi a vista de pájaro, PN6-1) */
      /* el punto del aro se elige en el primer cuadro, con la cámara ya puesta; el aro del paso a va en el suelo, a unos 5-6 m de Solón, hacia el interlocutor; la cámara no se mueve */
  }
  function guiaFin() { if (guiaPaso) marcarVista(); guiaPunto = null; guiaPaso = null; guiaAro = guiaRot = null; $('saltar').hidden = true; $('mapa').classList.remove('pc-pulsa'); rotEspera(); }
  $('saltar').addEventListener('click', () => guiaFin());
  /* PN7f: tras ~6 s parado cerca de quien espera (Timón, Megacles) sin tocarle, sale sobre su cabeza la etiqueta «Toca a …»;
     se va al tocar la pantalla o al abrir la conversación */
  let ayudaT = 0, ayudaVis = false; const tocaE = $('toca');
  function cajaDe(p) {   /* PN7d: la caja de alguien en pantalla (pies a coronilla, ancho ~ un tercio del alto) */
    const y = Hp(p.x, p.z), a = new THREE.Vector3(p.x, y, p.z).project(camera), b = new THREE.Vector3(p.x, y + 1.8, p.z).project(camera), sx = (a.x + 1) / 2 * innerWidth, y0 = (1 - a.y) / 2 * innerHeight, y1 = (1 - b.y) / 2 * innerHeight, w = Math.abs(y0 - y1) * 0.3;
    return { x0: sx - w, x1: sx + w, y0: Math.min(y0, y1), y1: Math.max(y0, y1) }; }
  function ayudaToca() {
    const o = (guiaPaso === 'b' || guiaPaso === 'e') ? guiaAro : null;
    const puede = o && !estado.hablando && !pagAbierta && introI < 0 && !cam.mapa && !bocadillo.classList.contains('pc-abierto') && !solon.anda && !estado.destino && !g0 && Math.hypot(o.x - solon.x, o.z - solon.z) < 9;
    ayudaT = puede && performance.now() - (cam.tocado || 0) > 1500 ? ayudaT + dtG : 0;
    let ver = false;
    if (puede && ayudaT > API.guiaAyudaS) { camera.updateMatrixWorld(); const n = o.nombre === 'Heraldo' ? 'Toca al heraldo' : 'Toca a ' + (o.nombre || 'él'); if (tocaE.lastChild.textContent !== n) tocaE.lastChild.textContent = n;
      const q = posGente(o, 1.95 + (o.dy || 0)).project(camera), sb = cajaDe(solon), hw = (tocaE.lastChild.offsetWidth || 130) / 2 + 4; let sx = (q.x + 1) / 2 * innerWidth, sy = (1 - q.y) / 2 * innerHeight - 8;   /* la etiqueta encima de la cabeza */
      if (sx + hw > sb.x0 && sx - hw < sb.x1 && sy > sb.y0 && sy - 34 < sb.y1) sx = sx >= (sb.x0 + sb.x1) / 2 ? sb.x1 + hw + 4 : sb.x0 - hw - 4;   /* si cae sobre Solón, se aparta hacia el lado libre */
      sx = clamp(sx, hw + 4, innerWidth - hw - 4); sy = Math.max(sy, 120);
      if (q.z < 1 && sy < innerHeight - 90) { ver = true; tocaE.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px)`; } }
    if (ver !== ayudaVis) { ayudaVis = ver; tocaE.style.display = ver ? 'block' : 'none'; }
  }
  function guiaTick() {
    const g = $('guia'); if (!g || !solon) return;
    if (guiaPaso === 'a' && guiaPunto) {
      if (!guiaOk && !solon.anda && !estado.destino && Math.abs(difAng(aTimon(solon.x, solon.z), solon.yaw)) > 0.08) solon.yaw += difAng(aTimon(solon.x, solon.z), solon.yaw) * (1 - Math.exp(-dtG * 5));   /* PN7d: al llegar a ARRANQUE se vuelve hacia Timón */
      else if (!guiaOk && (cam.hablaT || 0) < 0.03 && cam.mapaT < 0.05 && !solon.anda && !estado.destino) { guiaPunto = guiaElegir(guiaObj); guiaOk = true; }   // PN7b: se elige con la cámara ya al hombro (antes, aún en el primer plano de la presentación: quedaba fuera, PN7-ex-3)
      if (guiaOk && Math.hypot(guiaPunto.x - solon.x, guiaPunto.z - solon.z) < 2.2) guiaVa('b');
    }
    /* PN7b: la guía no se atasca si Timón (o quien espere) no llega a abrirse: al acercarte te habla él; y si pasa medio minuto, sigue */
    if ((guiaPaso === 'b' || guiaPaso === 'e') && guiaAro && !estado.hablando && !pagAbierta && introI < 0 && !cam.mapa) {
      guiaCerca = !solon.anda && !estado.destino && performance.now() - (cam.tocado || 0) > 2500 && Math.hypot(guiaAro.x - solon.x, guiaAro.z - solon.z) < 3.6 ? guiaCerca + dtG : 0;
      if (guiaCerca > API.guiaCercaS) { guiaCerca = 0; hablar(guiaAro); }   // salvavidas (PN7c: 25 s): si no le tocas, al final te habla él
      guiaQuieto = !solon.anda && !estado.destino && performance.now() - (cam.tocado || 0) > 2500 ? guiaQuieto + dtG : guiaQuieto;   // cuenta solo el rato parado, sin andar ni girar
      if (guiaPaso === 'b' && guiaQuieto > API.guiaEsperaS) guiaVa('c');
    }
    ayudaToca();
    const alto = bocadillo.classList.contains('pc-abierto'); let txt = cambioTxt || guiaTexto(); if (!cambioTxt && alto) txt = '';
    if (txt !== guiaPuesto) { guiaPuesto = txt; g.textContent = txt; }
    g.style.display = txt && !pagAbierta ? 'block' : 'none'; g.classList.toggle('pc-alto', alto);
  }
  /* qué cambió al decidir: una o dos líneas en palabras, sin cifras */
  /* PN7 (PN6, punto 6): los bandos, dichos con quién son. Heródoto 1.59 y Aristóteles, Const. Aten. 13.4: la Llanura (los nobles
     con tierras, Licurgo), la Costa (Megacles; gente de mar y de comercio, «probable») y la Montaña (los más pobres, luego Pisístrato). */
  const BANDO_TXT = { llanura: 'Los nobles de la Llanura', costa: 'Los mercaderes de la Costa', montana: 'Los pobres de la Montaña' };
  function cambioPalabras(M, a, r0, n0) {
    const G = globalThis.POLITEIA_MOTOR, r1 = G.resumen(M), L = [];
    if (a.id.startsWith('ley_')) { const nl = M.cronica.slice(n0).find((c) => c.tipo === 'ley'), m = nl && nl.texto.match(/«([^»]+)»/); L.push(nl && /rechaza/.test(nl.texto) ? 'La ley no pasó' : 'Ley aprobada: ' + (m ? m[1] : 'la propuesta')); }
    const NB = BANDO_TXT, bs = r1.bandos.map((b, i) => ({ id: b.id, d: b.apoyo - r0.bandos[i].apoyo })).filter((b) => Math.abs(b.d) >= 2).sort((x, y) => Math.abs(y.d) - Math.abs(x.d));
    for (const b of bs) L.push(NB[b.id] + ' te aprecian ' + (b.d > 0 ? 'más' : 'menos'));
    const c0 = r0.ciudad, c1 = r1.ciudad;
    if (Math.abs(c1.grano - c0.grano) >= 2) L.push((c1.grano > c0.grano ? 'Más' : 'Menos') + ' grano en la ciudad');
    if (Math.abs(c1.concordia - c0.concordia) >= 2) L.push((c1.concordia > c0.concordia ? 'Más' : 'Menos') + ' concordia');
    if (Math.abs(c1.plata - c0.plata) >= 2) L.push((c1.plata > c0.plata ? 'Más' : 'Menos') + ' plata');
    if (!L.length) return; cambioTxt = L.slice(0, 2).join(' · '); clearTimeout(tCambio); tCambio = setTimeout(() => { cambioTxt = ''; }, 5000);
  }
  /* páginas a pantalla: fin de estación, derrota y finales */
  function pagAbrir(o) {
    const c = $('pagina'), caja = c.firstChild; pagFns = {};
    caja.innerHTML = `<h2>${html(gl(o.titulo))}</h2>` + o.frases.map((f) => `<p>${html(gl(f))}</p>`).join('') + (o.espera ? `<p class="pc-espera-l"><b>Lo que te espera:</b> ${html(gl(o.espera))}</p>` : '') +
      '<div class="pc-bots">' + o.botones.map((b) => { pagFns[b.id] = b.fn; return `<button type="button" data-b="${b.id}"${b.id === 'seguir' || b.id === 'repetir' ? ' class="pc-prim"' : ''}>${html(b.txt)}</button>`; }).join('') + '</div>';
    pagAbierta = true; c.classList.remove('pc-abierto'); c.classList.toggle('pc-mundo', !!o.mundo); void c.offsetWidth; c.classList.add('pc-abierto');
  }
  function pagCerrar() { pagAbierta = false; $('pagina').classList.remove('pc-abierto');
    if (cam.vuelo) { cam.vuelo = null; cam.foco = null; solon.x = ARRANQUE.x; solon.z = ARRANQUE.z; solon.yaw = aTimon(ARRANQUE.x, ARRANQUE.z); cam.tx = solon.x; cam.tz = solon.z; alHombro(); }   // PN8: tras el vuelo, de nuevo al hombro, saliendo de casa
    if (lineaFija) { lineaFija = null; aplicarMotor(); } }
  const pagClic = (id) => { const b = $('pagina').querySelector('button[data-b="' + id + '"]'); if (!b || !pagAbierta) return false; b.click(); return true; };
  $('pagina').addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button[data-b]'); if (b && pagFns[b.dataset.b]) pagFns[b.dataset.b](); });
  function finEstacion(M, a, ini0, est0, anio0) {
    const G = globalThis.POLITEIA_MOTOR, fin = M.fin, salir = { id: 'salir', txt: 'Salir', fn: () => $('salir').click() };
    if (fin && fin.clase === 'derrota') {
      pagAbrir({ titulo: 'Te han derrocado', frases: [fin.nombre + '. ' + fin.texto], botones: [{ id: 'repetir', txt: 'Repetir la estación', fn: () => { const N = G.repetir(ultM); if (N.fin) return; pagCerrar(); aplicarMotor(N); if (opciones.alCambiar) opciones.alCambiar(N); } }, salir] }); return;
    }
    if (fin) { pagAbrir({ titulo: fin.nombre || 'Fin', frases: [fin.linea || fin.texto || ''], botones: [salir] }); return; }
    const r1 = G.resumen(M), r0 = ini0 && ini0.r, F = [];
    for (const c of M.cronica) if (c.estacion === est0 && c.anio === anio0 && ['ley', 'crisis', 'cosecha', 'causa'].includes(c.tipo)) { const t = c.texto.replace(/\s*\([^)]*\)/g, '').trim(); if (t && !/\d/.test(t) && !F.includes(t)) F.push(/[.!?]$/.test(t) ? t : t + '.'); }
    const P = F.slice(0, 2);
    /* PN8: cerrar sin hacer nada (resumen().descuido) se cuenta primero, con el aviso del motor («La gente murmura…») */
    { const DT = globalThis.POLITEIA_MOTOR_DATOS, t = r1.descuido > 0 && DT && DT.TEXTOS && DT.TEXTOS.descuido; if (t && !P.includes(t)) P.unshift(t); }
    if (r0) {
      const NB = BANDO_TXT, bs = r1.bandos.map((b, i) => ({ id: b.id, d: b.apoyo - r0.bandos[i].apoyo })).filter((b) => Math.abs(b.d) >= 3).sort((x, y) => Math.abs(y.d) - Math.abs(x.d));
      if (bs.length) P.push(NB[bs[0].id] + ' te aprecian ' + (bs[0].d > 0 ? 'más' : 'menos') + ' que al empezar.');
      const dg = r1.ciudad.grano - r0.ciudad.grano, dc = r1.ciudad.concordia - r0.ciudad.concordia, dp = r1.ciudad.plata - r0.ciudad.plata;
      if (Math.abs(dg) >= 4) P.push(dg > 0 ? 'Los graneros acabaron la estación más llenos.' : 'El grano escaseó más que al empezar.');
      if (Math.abs(dc) >= 3) P.push(dc > 0 ? 'Hay más concordia en las calles.' : 'Hay más rencor en las calles.');
      if (Math.abs(dp) >= 4) P.push(dp > 0 ? 'La plata de la ciudad creció.' : 'La plata se resintió.');
    }
    if (P.length < 2) P.push('La ciudad respiró hasta la estación siguiente.');
    const am = r1.amenazas.slice().sort((x, y) => (y.cuando === 'al cerrar') - (x.cuando === 'al cerrar'))[0], sig = M.estacion;
    /* PN8 (CA48 · E12): ya no es una página: Solón vuelve a casa y la cámara sobrevuela lo que cambió (la Asamblea si hubo ley, si no el ágora;
       los campos, con o sin piedras de deuda; las casas nobles si la Llanura o la Costa te aprecian menos; y tu casa), con ≤ 3 líneas abajo */
    const huboLey = M.cronica.some((c) => c.estacion === est0 && c.anio === anio0 && c.tipo === 'ley') || (a && String(a.id).startsWith('ley_')) || !!(r0 && JSON.stringify(r0.leyes || {}) !== JSON.stringify(r1.leyes || {})),   /* PN9: también si la ley salió con el último rato o cambió las leyes */ bajaNoble = r0 && r1.bandos.some((b, i) => (b.id === 'llanura' || b.id === 'costa') && b.apoyo - r0.bandos[i].apoyo <= -3);
    const paradas = [{ ...(huboLey ? FOCOS.asamblea : FOCOS.agora), d: 24, el: 0.72 }, { ...FOCOS.campos, az: Math.PI / 2 + CAMPOS[0].r, d: 27, el: 0.75 }];   // alta (≈ 40°): por encima de los tejados
    if (bajaNoble) paradas.push({ ...FOCOS.nobles, d: 20, el: 0.7 }); paradas.push({ x: UMBRAL.x, z: UMBRAL.z, az: UMBRAL.yaw, d: 16, el: 0.55 });   // y acaba en tu casa: Solón en su puerta, de frente
    cerrarDialogo(); ponerMapa(false); solon.x = UMBRAL.x; solon.z = UMBRAL.z; solon.yaw = UMBRAL.yaw; solon.anda = false; estado.destino = null; estado.queHablar = null; estado.sel = null;
    cam.vuelo = { paradas, tt: 0, ms: API.vueloMs, i: -1 };
    /* PN9 (CA4): si la estación nueva viene de un salto de más de un año, «Seguir» abre la escena del salto en la ciudad */
    const nS = M.anio - anio0, S = nS > 1 ? datosSalto(r1, nS, M.anio, anio0) : null, rvA = S && relevoPendiente(r1) && r1.relevo.causa === 'muerte' && r1.relevo.anio > anio0 && r1.relevo.anio < M.anio ? r1.relevo.anio : null;   // PN12d: si alguien muere a mitad del salto, primero su funeral (en su año) y después el salto
    pagAbrir({ mundo: true, titulo: 'Fin ' + (est0 === 'primavera' ? 'de la ' : 'del ') + est0 + ', ' + Math.abs(anio0) + ' a.C.', frases: P.slice(0, am ? 2 : 3), espera: am ? am.texto : '', botones: [{ id: 'seguir', txt: 'Seguir: ' + sig, fn: S ? () => { pagCerrar(); if (rvA != null) { saltoTras = S; quizaRelevo(); } else iniciarSalto(S); } : () => { pagCerrar(); quizaRelevo(); } }] });
  }

  /* ---------------- PN9 · CA4: el salto de años en el mundo (Historia 4 de la spec) ----------------
     Corto (2–9 años, ~6,5 s): la cámara sube sobre la ciudad 4 s con «Pasan cuatro años» y una línea, y baja a tu casa, con tu personaje algo mayor.
     Largo (10 o más, ~14 s): sube, la ciudad crece delante (casas en la ladera, luego el templo de piedra), tres líneas una a una, y baja a
     tu gobernante a su puerta. Nunca más de 3 líneas a la vez; sin página quieta. El tiempo es de juego: a tirones, se ven todas las etapas. */
  const NUM = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte',
    'veintiún', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve', 'treinta'];
  const anosTxt = (n) => (n === 1 ? 'Pasa un año' : 'Pasan ' + (NUM[n] || n) + ' años');
  const tituloSalto = (S) => (S.trasRelevo ? Math.abs(S.anio0) + ' → ' + Math.abs(S.anio) + ': ' + anosTxt(S.n).toLowerCase() : anosTxt(S.n));   // PN12d: tras un relevo, «560 → 546: pasan catorce años»
  let saltoTras = null;
  /* líneas de reserva si el motor no trae resumen().salto. 561: Const. Aten. 13–14; Heródoto 1.59 (histórico) */
  const SALTO_CORTO = ['Las tablas de tus leyes siguen en el ágora; los bandos, también.'];
  const SALTO_561 = ['Solón volvió de su viaje.', 'Damasias quiso quedarse de arconte y lo echaron.', 'Ahora tres bandos se reparten la ciudad: la Llanura de Licurgo, la Costa de Megacles y la Montaña de Pisístrato.'];
  const SALTO_LARGO = ['La ciudad creció mientras tanto: casas nuevas suben por la ladera.'];
  function datosSalto(r1, n, anio, anio0) {
    const s = r1.salto && r1.salto.n > 1 ? r1.salto : null, largo = s ? !!s.largo : n >= 10;
    const lineas = [...(s && s.lineas && s.lineas.length ? s.lineas : largo ? (anio === -561 ? SALTO_561 : SALTO_LARGO) : SALTO_CORTO)].slice(0, largo ? 3 : 1);
    for (let i = 0; i < lineas.length; i++) lineas[i] = lineas[i].replace(/^Pasan? [^.]*años?\.\s*/, '') || lineas[i];
    const pend = relevoPendiente(r1);   // PN9 (CA5): con relevo pendiente, el salto baja al que gobernaba; el cambio lo cuenta la escena del relevo
    return { n: s ? s.n : n, largo, lineas: lineas.map(gl), anio, anio0, gob: pend ? r1.relevo.de.nombre : r1.gobernante, edad: pend ? r1.relevo.de.edad : r1.edad, estacion: r1.estacion };
  }
  const CENTRO = { x: 2, z: -10 }, LADERA = { x: 0, z: -30 }, ALTO = { x: -4, z: -44 };
  function saltoTexto(t, l) { const c = $('salto'), b = c.querySelector('b'), p = c.querySelector('p');
    if (b.textContent !== t) { b.textContent = t; b.classList.remove('pc-ent'); void b.offsetWidth; b.classList.add('pc-ent'); }
    if (p.textContent !== l) { p.textContent = l; p.classList.remove('pc-ent'); void p.offsetWidth; p.classList.add('pc-ent'); } }
  function iniciarSalto(S) {
    cerrarDialogo(); quitarFoco(); ponerMapa(false); solon.x = UMBRAL.x; solon.z = UMBRAL.z; solon.yaw = UMBRAL.yaw; solon.anda = false; estado.destino = null; estado.queHablar = null; estado.sel = null;
    const nuevas = obras.filter((o) => S.anio >= o.desde && !(S.anio0 >= o.desde));
    for (const o of nuevas) o.obj.visible = false;   // la ciudad de antes: lo nuevo crece delante
    /* PN12b: lo alto mira al centro de lo nuevo que cae junto: el templo, la casa y el olivo más cercanos a él (de pie, el cuadro es estrecho) */
    let alto = ALTO; { const T = nuevas.find((o) => o.templo), cerca = (f) => nuevas.filter(f).sort((a, b) => Math.hypot(a.x - T.x, a.z - T.z) - Math.hypot(b.x - T.x, b.z - T.z))[0];
      if (T) { const q = [T, cerca((o) => !o.templo && !o.olivo), cerca((o) => o.olivo)].filter(Boolean); alto = { x: q.reduce((s, o) => s + o.x, 0) / q.length, z: q.reduce((s, o) => s + o.z, 0) / q.length }; } }
    cam.salto = { ...S, tt: 0, dur: S.largo ? API.saltoLargoS : API.saltoCortoS, az0: cam.az, d0: cam.d, el0: cam.el, nuevas, vistas: 0, alto };
    $('salto').hidden = false; saltoTexto(tituloSalto(S), '');
  }
  function pasoSalto(dt) {
    const Z = cam.salto; Z.tt += dt; if (API.saltoAlto != null && Z.tt > API.saltoAlto) Z.tt = API.saltoAlto;   // pruebas y capturas: la escena se detiene en ese segundo
    const t = Z.tt, ab = (a, b, x, y) => lerp(x, y, sstep(a, b, t)), dur = Z.dur, baja = dur - (Z.largo ? 3.2 : 2.6), fin = dur - 0.9;
    const arr = Z.largo ? LADERA : CENTRO, alto = Z.largo ? (innerWidth < innerHeight ? 92 : 72) : 62, elA = Z.largo ? 0.78 : 0.82, azA = Z.largo ? 0.12 : Z.az0 + 0.5;
    let fx, fz, d, el, az;
    if (t < baja) {   // sube (y, en el largo, mira crecer la ladera hacia la acrópolis)
      const u = Z.largo ? 2.6 : 3.6; fx = ab(0, u, UMBRAL.x, arr.x); fz = ab(0, u, UMBRAL.z, arr.z); d = ab(0, u, Z.d0, alto); el = ab(0, u, Z.el0, elA); az = Z.az0 + difAng(azA, Z.az0) * sstep(0, u, t) + t * 0.03;
      if (Z.largo) { fx = lerp(fx, Z.alto.x, sstep(u, baja, t)); fz = lerp(fz, Z.alto.z, sstep(u, baja, t)); d -= 12 * sstep(u, baja, t); az -= 0.25 * sstep(u, baja, t); }
      Z.az1 = az; Z.fx1 = fx; Z.fz1 = fz; Z.d1 = d; Z.el1 = el;
    } else {   // baja a su puerta, de frente, por la mañana
      const k = sstep(baja, fin, t); fx = lerp(Z.fx1, UMBRAL.x, k); fz = lerp(Z.fz1, UMBRAL.z, k); d = lerp(Z.d1, 5.6, k); el = lerp(Z.el1, 0.2, k); az = Z.az1 + difAng(UMBRAL.yaw + 0.35, Z.az1) * k;
    }
    cam.foco = { x: fx, z: fz }; cam.d = d; cam.el = el; cam.az = az;
    if (Z.largo) for (const o of Z.nuevas) {   // crecen por tandas: casas de abajo arriba, luego el templo
      const t0 = 3.0 + o.tanda * 1.8, k = sstep(t0, t0 + 1.3, t); o.obj.visible = k > 0.01; o.obj.scale.set(o.k, o.k * Math.max(0.02, k), o.k);
      if (k >= 1 && !o.puesta) { o.puesta = true; obst.push({ x: o.x, z: o.z, r: o.r }); } }
    /* rótulo: corto, el título y su línea mientras sube; largo, una línea por pantalla; al bajar, quién eres y cuántos años tienes */
    if (t >= baja) saltoTexto(Z.gob + ', ' + Z.edad + ' años', (Z.estacion ? Z.estacion.charAt(0).toUpperCase() + Z.estacion.slice(1) + ' de ' : '') + Math.abs(Z.anio) + ' a.C.');
    else if (!Z.largo) saltoTexto(tituloSalto(Z), t > 0.5 ? Z.lineas[0] || '' : '');
    else { const L = Z.lineas, w = (baja - 2.4) / Math.max(1, L.length), i = t < 2.4 ? -1 : Math.min(L.length - 1, Math.floor((t - 2.4) / w)); saltoTexto(tituloSalto(Z), i >= 0 ? L[i] : ''); Z.vistas = Math.max(Z.vistas, i + 1); }
    if (t >= dur) finSalto();
  }
  function finSalto() {
    const Z = cam.salto; cam.salto = null; cam.foco = null; $('salto').hidden = true; obrasPorAnio(Z.anio);
    solon.x = UMBRAL.x; solon.z = UMBRAL.z; solon.yaw = aTimon(UMBRAL.x, UMBRAL.z); cam.tx = solon.x; cam.tz = solon.z; alHombro(); estado.destino = { x: ARRANQUE.x, z: ARRANQUE.z };   // sale de su puerta: se ve su paso
    if (Z.trasRelevo) { lineaFija = null; aplicarMotor(); }   // PN12d: solo al acabar el salto, la línea de arriba pasa al año nuevo
    API.saltosVistos = (API.saltosVistos || 0) + 1; quizaRelevo();
  }

  /* ---------------- PN9 · CA5 (E17): el relevo en el mundo ----------------
     Muerte: la prothesis. El difunto, tumbado en su lecho ante su casa y cubierto hasta el pecho; alrededor, mujeres con los brazos
     en alto (el lamento), un criado a los pies y el heredero de pie a la cabecera. La cámara se acerca; luego, primer plano de la cara
     nueva con la frase del motor. Retiro: un barco se aleja del muelle con el que se va. Golpe: hombres con porras en la acrópolis.
     Fuente de la prothesis: Boardman, Athenian Black Figure Vases (1974), escenas de prothesis en vasos áticos (lecho, plañideras con
     las manos alzadas o en la cabeza). Dictamen: probable. Fócilo, hijo de Solón: inventado (licencia de juego).
     El jugador lleva después al heredero: otra figura (más joven, otra ropa) y la línea de arriba dice su nombre y edad. */
  const FIG_HEREDERO = 'ecuestre', EXTRA_GLB = ['ecuestre', 'matrona', 'plebeya'];
  const figuraDe = (nombre) => (nombre === 'Solón' ? MODS.solon : FIG_HEREDERO);
  const claveRelevo = (rv) => (rv ? rv.a.id + '@' + rv.anio + '/' + rv.paso : '');
  const relevoPendiente = (r) => !!(r && r.relevo && ultM && ultM.relevoVisto !== claveRelevo(r.relevo));
  function cambiarFigura(nombre) {
    const clave = figuraDe(nombre); if (!solon || !glbs[clave]) return; solon.nombre = nombre; if ((solon.figura || MODS.solon) === clave) return;
    const o = glbs[clave].clone(true); o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; } }); o.rotation.order = 'YXZ'; scene.add(o);
    scene.remove(solon.obj); solon.obj = o; solon.figura = clave; edadVis.u = null; prepararEdad();
  }
  function figuraQuieta(clave, x, z, yaw, k = 0.98) {
    const o = glbs[clave].clone(true); o.traverse((m) => { if (m.isMesh) m.castShadow = true; }); o.rotation.order = 'YXZ';
    o.position.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(o, true); o.userData.alto = c.max.y - c.min.y;
    o.position.set(x, Hp(x, z), z); o.rotation.y = yaw; o.scale.setScalar(k); return o;
  }
  const PORRA = new THREE.MeshLambertMaterial({ color: 0x5a3b22 });
  /* los modelos son rígidos: dos brazos alzados (del hombro a por encima de la cabeza) que se mecen en el lamento; con porra, uno la lleva */
  function conPorra(o) { const a = o.userData.alto, p = new THREE.Mesh(new THREE.CylinderGeometry(a * 0.022, a * 0.012, a * 0.4, 7), PORRA); p.position.set(-a * 0.15, a * 0.55, a * 0.06); p.rotation.x = 0.5; p.castShadow = true; o.add(p); }   // la porra, en la mano derecha
  function lecho() {
    const g = new THREE.Group(), madera = new THREE.MeshLambertMaterial({ color: 0x6f4a2c }), tela = new THREE.MeshLambertMaterial({ color: 0xcfc09a }), L = 2.2, W = 0.9, Hh = 0.72;
    const caja = (sx, sy, sz, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
    caja(L, 0.1, W, madera, 0, Hh, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) caja(0.11, Hh, 0.11, madera, sx * (L / 2 - 0.08), Hh / 2, sz * (W / 2 - 0.08));
    caja(0.08, 0.5, W, madera, L / 2 - 0.04, Hh + 0.28, 0);                                     // cabecero
    caja(L + 0.1, 0.05, W + 0.12, tela, 0, Hh + 0.07, 0); for (const sz of [-1, 1]) caja(L + 0.1, 0.16, 0.02, tela, 0, Hh - 0.01, sz * (W / 2 + 0.06));   // la sábana cae un poco por los lados: las patas se ven
    caja(0.4, 0.2, 0.62, new THREE.MeshLambertMaterial({ color: 0xb59a6a }), L / 2 - 0.3, Hh + 0.19, 0);   // almohada, de otro tono
    return { g, top: Hh + 0.1, L };
  }
  const RELEVO_TXT = { muerte: (de) => [de.nombre + ' ha muerto', 'A los ' + de.edad + ' años. Las mujeres lo lloran ante su casa.'], retiro: (de) => [de.nombre + ' se retira', 'Se va por mar. Ya no gobernará.'], golpe: (de) => ['Golpe en la acrópolis', 'Hombres con porras echan a ' + de.nombre + '.'] };
  function fraseCorta(f) { const fr = String(f || '').match(/[^.]+\.?/g) || []; let s = ''; for (const x of fr) { if (s && (s + x).length > 110) break; s += x; } return s.trim(); }   // ≤ 3 líneas
  /* PN9 (examen E17): el difunto conserva sus canas. Copia propia de los materiales con la máscara de ponEdad, pero medida en el espacio
     del propio cuerpo (tumbado en el lecho, la altura del mundo ya no separa la cabeza del resto) */
  function canasCuerpo(obj, yRel, canas) {
    const u = { canas: { value: canas }, y: { value: yRel }, inv: { value: new THREE.Matrix4() } };
    obj.traverse((m) => { if (!m.isMesh) return; m.material = Array.isArray(m.material) ? m.material.map((x) => x.clone()) : m.material.clone();
      m.onBeforeRender = () => { u.inv.value.copy(obj.matrixWorld).invert(); };
      for (const mt of [].concat(m.material)) { mt.onBeforeCompile = (sh) => { sh.uniforms.uCanas = u.canas; sh.uniforms.uCanasY = u.y; sh.uniforms.uCanasInv = u.inv;
        sh.vertexShader = 'uniform mat4 uCanasInv; varying float vCanasY;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vCanasY = (uCanasInv * modelMatrix * vec4(transformed, 1.0)).y;');
        sh.fragmentShader = 'uniform float uCanas; uniform float uCanasY; varying float vCanasY;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
 { float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)); float zona = smoothstep(uCanasY - 0.03, uCanasY + 0.03, vCanasY);
   float pelo = 1.0 - smoothstep(0.05, 0.11, lum); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.74, 0.73, 0.70) * (0.78 + lum * 0.6), uCanas * zona * pelo); }`); };
        mt.customProgramCacheKey = () => 'pc-canas-cuerpo'; } });
    obj.userData.canas = canas;
  }
  /* PN10 (fallo 3): Megacles también envejece. Su figura (el censor) ya trae pelo y barba blancos: esa es su cara de 561 (≈ 33 años
     después, algo encorvado). En 594 es un hombre hecho: el pelo y la barba claros y sin color, de la barbilla para arriba, se tiñen de castaño oscuro */
  let megU = null;
  function edadMegacles(anio) {
    if (!megacles || !megacles.obj) return; const viejo = (+anio || -594) >= -575;
    if (!megU) { const o = megacles.obj, p = o.position.clone(), r = o.rotation.clone(), k = o.scale.x; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrixWorld(true);
      const caja = new THREE.Box3().setFromObject(o, true), u = megU = { joven: { value: 1 }, y: { value: caja.min.y + (caja.max.y - caja.min.y) * 0.815 }, inv: { value: new THREE.Matrix4() } };
      o.position.copy(p); o.rotation.copy(r); o.scale.setScalar(k); o.updateMatrixWorld(true);
      o.traverse((m) => { if (!m.isMesh) return; m.material = Array.isArray(m.material) ? m.material.map((x) => x.clone()) : m.material.clone(); m.onBeforeRender = () => { u.inv.value.copy(o.matrixWorld).invert(); };
        for (const mt of [].concat(m.material)) { mt.onBeforeCompile = (sh) => { sh.uniforms.uJoven = u.joven; sh.uniforms.uJovenY = u.y; sh.uniforms.uJovenInv = u.inv;
          sh.vertexShader = 'uniform mat4 uJovenInv; varying float vJovenY;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vJovenY = (uJovenInv * modelMatrix * vec4(transformed, 1.0)).y;');
          sh.fragmentShader = 'uniform float uJoven; uniform float uJovenY; varying float vJovenY;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
 { vec3 c = diffuseColor.rgb; float lum = dot(c, vec3(0.299, 0.587, 0.114)), sat = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
   float zona = smoothstep(uJovenY - 0.02, uJovenY + 0.02, vJovenY), canoso = smoothstep(0.1, 0.2, lum) * (1.0 - smoothstep(0.3, 0.45, sat / max(lum, 0.05)));
   diffuseColor.rgb = mix(c, vec3(0.16, 0.11, 0.075) * (0.7 + lum * 0.6), uJoven * zona * canoso); }`); };
          mt.customProgramCacheKey = () => 'pc-megacles-joven'; } }); }
    megU.joven.value = viejo ? 0 : 1; megacles.encorva = viejo ? 0.06 : 0; megacles.edadVieja = viejo;
  }
  function iniciarRelevo(rv) {
    const G = globalThis.POLITEIA_MOTOR; ultM.relevoVisto = claveRelevo(rv); if (opciones.alCambiar) opciones.alCambiar(ultM);
    cerrarDialogo(); quitarFoco(); ponerMapa(false); estado.destino = null; estado.queHablar = null; estado.sel = null; estado.hablando = null; solon.anda = false;
    const eDe = rv.de && rv.de.edad, cuerpo = solon.obj.clone(true), canasDe = eDe ? [0, 0.85, 1][eDe >= 65 ? 2 : eDe >= 55 ? 1 : 0] : edadVis.u ? edadVis.u.canas.value : 0, yRelDe = edadVis.yRel; canasCuerpo(cuerpo, yRelDe, canasDe); cambiarFigura(rv.a.nombre); ponEdad(rv.a.edad);   // a la vista: el viejo se queda en el lecho (o en el barco), el nuevo de pie
    const grupo = new THREE.Group(); scene.add(grupo); const brazos = [], yaw = UMBRAL.yaw, dir = [Math.sin(yaw), Math.cos(yaw)], perp = [Math.cos(yaw), -Math.sin(yaw)];
    const causa = RELEVO_TXT[rv.causa] ? rv.causa : 'muerte', [tit, lin] = RELEVO_TXT[causa](rv.de);
    const Z = { rv, causa, tt: 0, fase: 'mundo', durMundo: API.relevoMundoS, durCara: API.relevoCaraS, grupo, brazos, frase: gl(fraseCorta(rv.frase || 'Ahora eres ' + rv.a.nombre + ', ' + rv.a.edad + ' años.')), personas: 0, canasDifunto: canasDe };
    /* PN12d: en el funeral y el relevo, arriba el año de la muerte y la edad del difunto; el rótulo, el año en que hereda. Solón muere h. 560/559
       (Plutarco, Solón 32, que cita a Fanias; histórico, fecha discutida). Fócilo y su edad: licencia de juego (inventado para el relevo de D25) */
    if (causa === 'muerte' && rv.anio != null) { const q = /^Ahora eres [^,]+, (.+?), \d+ años\./.exec(rv.frase || ''), A = Math.abs(rv.anio);
      Z.frase = gl(fraseCorta('En ' + A + ' hereda ' + rv.a.nombre + (q ? ', ' + q[1] : '') + ', con ' + rv.a.edad + ' años. ' + (rv.porque || '')));
      lineaFija = [A + ' a.C. · Muere ' + rv.de.nombre + ', ' + rv.de.edad, '']; pintaLinea(lineaFija); }
    if (causa === 'muerte') {
      const C = { x: UMBRAL.x + dir[0] * 3.4, z: UMBRAL.z + dir[1] * 3.4 }, W = (lx, lz) => ({ x: C.x + perp[0] * lx + dir[0] * lz, z: C.z + perp[1] * lx + dir[1] * lz });
      const l = lecho(); l.g.position.set(C.x, Hp(C.x, C.z), C.z); l.g.rotation.y = yaw; grupo.add(l.g);
      cuerpo.traverse((o) => { if (o.name === 'baston') o.visible = false; }); cuerpo.position.set(0, 0, 0); cuerpo.scale.setScalar(1); cuerpo.rotation.set(-Math.PI / 2, -Math.PI / 2, 0); cuerpo.visible = true;
      const env = new THREE.Group(); env.add(cuerpo); env.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(env, true);
      cuerpo.position.set(-(b.min.x + b.max.x) / 2 + 0.05, l.top + 0.04 - b.min.y, -(b.min.z + b.max.z) / 2); l.g.add(env);
      const largo = b.max.x - b.min.x, grueso = b.max.y - b.min.y, ancho = b.max.z - b.min.z;
      const manto = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.2, 0.62), new THREE.MeshLambertMaterial({ color: 0x6a2418 }));   // el paño, sobre las piernas
      manto.position.set(-l.L / 2 + 0.55, l.top + 0.14, 0); void largo; void grueso; void ancho; manto.castShadow = true; l.g.add(manto);   /* paño rojo oscuro sobre las piernas; medido sobre el lecho (la caja del cuerpo cuenta piezas ocultas, como el bastón) */
      for (const [clave, lx, lz, gi] of [['matrona', -0.55, -1.0, 0.35], ['plebeya', 0.25, -1.05, 0], ['dama', 1.0, -0.95, -0.35]]) { const p = W(lx, lz), o = figuraQuieta(clave, p.x, p.z, yaw + gi); o.rotation.x = 0.2; o.rotation.z = -gi * 0.25; grupo.add(o); Z.personas++; Z.inclinadas = (Z.inclinadas || 0) + 1; }   // el lamento: inclinadas hacia el lecho, vueltas hacia el difunto (sin piezas añadidas)
      { const p = W(-1.65, 0.25), o = figuraQuieta('esclavo', p.x, p.z, yaw + Math.PI / 2); grupo.add(o); Z.personas++; }
      const h = W(1.45, 0.6); solon.x = h.x; solon.z = h.z; solon.yaw = yaw - Math.PI / 2 + 0.75; Z.personas++;
      Z.foco = { x: C.x, z: C.z }; Z.az = yaw + 0.3; Z.d0 = 16; Z.d1 = 7.6; Z.el0 = 0.55; Z.el1 = 0.3; Z.lecho = true;
    } else if (causa === 'retiro') {
      const bc = barcos[0], p0 = bc.obj.position.clone(), m = FOCOS.muelle, dx = p0.x - CENTRO.x, dz = p0.z - CENTRO.z, dl = Math.hypot(dx, dz) || 1;
      cuerpo.position.set(0, 0, 0); cuerpo.scale.setScalar(1); grupo.add(cuerpo); Z.barco = { bc, p0, v: [dx / dl, dz / dl], cuerpo };
      solon.x = m.x; solon.z = m.z - 2; solon.yaw = Math.atan2(p0.x - solon.x, p0.z - solon.z); Z.personas = 2;
      Z.foco = { x: (m.x + p0.x) / 2, z: (m.z + p0.z) / 2 }; Z.az = Math.atan2(CENTRO.x - Z.foco.x, CENTRO.z - Z.foco.z); Z.d0 = 26; Z.d1 = 20; Z.el0 = 0.5; Z.el1 = 0.4;
    } else {
      for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283, x = ALTO.x + Math.sin(a) * 1.6, z = ALTO.z + Math.cos(a) * 1.6, o = figuraQuieta(i % 2 ? 'liberto' : 'esclavo', x, z, a + Math.PI); conPorra(o); grupo.add(o); Z.personas++; }
      solon.x = ALTO.x; solon.z = ALTO.z; solon.yaw = 0; Z.personas++; Z.foco = { x: ALTO.x, z: ALTO.z }; Z.az = 0.3; Z.d0 = 14; Z.d1 = 7.5; Z.el0 = 0.6; Z.el1 = 0.35;
    }
    cam.relevo = Z; $('avisos').style.display = 'none'; $('salto').hidden = false; $('salto').classList.remove('pc-abajo'); saltoTexto(gl(tit), gl(lin));   // sin los avisos encima de la escena
  }
  function pasoRelevo(dt) {
    const Z = cam.relevo; Z.tt += dt; if (API.relevoAlto != null && Z.tt > API.relevoAlto) Z.tt = API.relevoAlto; const t = Z.tt;
    if (Z.fase === 'mundo') {
      const k = sstep(0, Z.durMundo * 0.8, t); cam.foco = Z.foco; cam.d = lerp(Z.d0, Z.d1, k); cam.el = lerp(Z.el0, Z.el1, k); cam.az = Z.az + 0.12 * k;
      for (const b of Z.brazos) b.p.rotation.z = b.base + 0.16 * Math.sin(t * 3.2 + b.ph);
      if (Z.barco) { const B = Z.barco, s = sstep(0.5, Z.durMundo, t) * 28; B.bc.obj.position.set(B.p0.x + B.v[0] * s, B.p0.y, B.p0.z + B.v[1] * s); B.cuerpo.position.set(B.bc.obj.position.x, B.p0.y + 0.9, B.bc.obj.position.z); }
      if (t >= Z.durMundo) caraRelevo();
    } else if (t >= Z.durCara) finRelevo();
  }
  function caraRelevo() {   // primer plano de la cara nueva, en su puerta, con la frase del motor
    const Z = cam.relevo; Z.fase = 'cara'; Z.tt = 0; Z.grupo.visible = false; cam.foco = null;
    solon.x = UMBRAL.x; solon.z = UMBRAL.z; solon.yaw = UMBRAL.yaw; cam.tx = solon.x; cam.tz = solon.z; estado.hablando = solon; encuadre(solon, false, 1.6, 3); $('salto').classList.add('pc-abajo'); saltoTexto('', Z.frase);   // la frase abajo: la cara, libre
  }
  function finRelevo() {
    const Z = cam.relevo; if (!Z) return; cam.relevo = null; scene.remove(Z.grupo); $('salto').hidden = true; cam.foco = null; if (estado.hablando === solon) estado.hablando = null;
    solon.x = UMBRAL.x; solon.z = UMBRAL.z; solon.yaw = aTimon(UMBRAL.x, UMBRAL.z); cam.tx = solon.x; cam.tz = solon.z; alHombro(); estado.destino = { x: ARRANQUE.x, z: ARRANQUE.z };
    const S = saltoTras; saltoTras = null; if (S && Z.rv.anio != null) lineaFija = [Math.abs(Z.rv.anio) + ' a.C. · ' + Z.rv.a.nombre + ', ' + Z.rv.a.edad, '']; else if (lineaFija && Z.causa === 'muerte') lineaFija = null;
    API.relevosVistos = (API.relevosVistos || 0) + 1; aplicarMotor();
    if (S) { const r = globalThis.POLITEIA_MOTOR.resumen(ultM); iniciarSalto(Object.assign(S, { trasRelevo: true, anio0: Z.rv.anio, n: S.anio - Z.rv.anio, gob: r.gobernante, edad: r.edad })); }   // PN12d: después del relevo, el salto desde el año de la muerte
  }
  function quizaRelevo() { const G = globalThis.POLITEIA_MOTOR; if (!G || !ultM || cam.relevo) return false; const r = G.resumen(ultM); if (!relevoPendiente(r)) return false; iniciarRelevo(r.relevo); return true; }
  $('asam').addEventListener('click', (e) => { const Z = cam.asam; if (!Z) return; const b = e.target.closest && e.target.closest('button[data-arg]'); if (b) { elegirArg(b.dataset.arg); return; }
    if (Z.fase === 'orador' && Z.tt > 1.2) Z.tt = Z.durOrador; else if (Z.fase === 'resultado' && Z.tt > 1.5) Z.tt = Z.durResultado; });   // un toque pasa al siguiente orador; al final, vuelve a la ciudad
  $('salto').addEventListener('click', () => { const Z = cam.relevo; if (!Z) return; if (Z.fase === 'mundo' && Z.tt > 2) Z.tt = Z.durMundo; else if (Z.fase === 'cara' && Z.tt > 1.5) Z.tt = Z.durCara; });   // un toque pasa a la cara, otro sigue
  /* ---------------- PN10b (CA15 · E8–E9): la ley se vota EN EL MUNDO. Ante el heraldo se elige una ley y en la explanada se forma el corro
     (30: Montaña 12, Llanura 9, Costa 9, como el motor); hablan los tres oradores, Solón elige su argumento y se alzan las manos grupo a grupo.
     Los modelos son rígidos: el brazo que se alza es una pieza añadida (manga del color del grupo y mano). Votar es licencia de juego (spec, Historia 1) */
  const GRUPO_TINTE = { montana: 0xbfa27c, llanura: 0xf4aaa0, costa: 0xa9c6f2 }, GRUPO_MANGA = { montana: 0x7a6242, llanura: 0x8e2f38, costa: 0x2e5a8c };
  const GRUPO_MODS = { montana: ['esclavo', 'plebeya', 'esclavo', 'artesana'], llanura: ['cuestor', 'matrona', 'cuestor', 'dama'], costa: ['liberto', 'artesana', 'plebeya', 'liberto'] };
  const GRUPO_ARCO = { montana: [-0.95, -0.34], llanura: [-0.26, 0.26], costa: [0.34, 0.95] }, BANDO_NOM = { montana: 'Montaña', llanura: 'Llanura', costa: 'Costa' };
  const ORADOR_MOD = { licurgo: 'censor', pisistrato: 'ecuestre' };   // Licurgo, viejo y canoso; Pisístrato, joven; Megacles es el de siempre, con el pelo oscuro de 594
  const tintes = new Map(), PIEL = new THREE.MeshLambertMaterial({ color: 0xc8956b }), mangas = {};
  function tenir(o, hex) { const c0 = new THREE.Color(hex); o.traverse((m) => { if (!m.isMesh) return; const f = (x) => { const k = x.uuid + ':' + hex; if (!tintes.has(k)) { const c = x.clone(); if (c.color) c.color.multiply(c0); tintes.set(k, c); } return tintes.get(k); }; m.material = Array.isArray(m.material) ? m.material.map(f) : f(m.material); }); }
  /* PN10b: el brazo DEL MODELO se separa (triángulos bajo la axila) y gira en el hombro: manga, piel, mano y material son los suyos.
     Sin huesos (malla rígida): el corte se busca en el hueco entre brazo y cuerpo, banda a banda; se guarda por geometría y lado.
     PN10c: el pivote es el hombro de verdad (la punta alta del brazo, a la altura del hombro y a su lado), no la recta del brazo alargada,
     que caía detrás de la cabeza; al girar, la punta del brazo sube hasta el pivote (no queda un hueco). lado 1: derecho (x local negativa); -1: izquierdo */
  const brazosGeo = new Map();
  function partirBrazo(geo, lado = 1) {
    const clave = geo.uuid + ':' + lado; if (brazosGeo.has(clave)) return brazosGeo.get(clave);
    let r = null; try {
      geo.computeBoundingBox(); const bb = geo.boundingBox, h = bb.max.y - bb.min.y, xc = (bb.min.x + bb.max.x) / 2, P = geo.attributes.position, n = P.count;
      const X = new Float32Array(n), Y = new Float32Array(n), Zz = new Float32Array(n); for (let i = 0; i < n; i++) { X[i] = lado * (P.getX(i) - xc) / h; Y[i] = (P.getY(i) - bb.min.y) / h; Zz[i] = P.getZ(i) / h; }
      const ba = [], bf = [];   // por banda: centro del brazo (y, x, z) y frontera brazo/cuerpo (y, x)
      for (let y0 = 0.4; y0 < 0.58; y0 += 0.02) {
        const ids = []; for (let i = 0; i < n; i++) if (Y[i] >= y0 && Y[i] < y0 + 0.02 && X[i] < -0.08 && X[i] > -0.34) ids.push(i);
        ids.sort((a, b) => X[a] - X[b]); let g = 0, gi = -1; for (let k = 1; k < ids.length; k++) { const d = X[ids[k]] - X[ids[k - 1]]; if (d > g) { g = d; gi = k; } }
        if (g < 0.012 || gi < 3) continue; let sx = 0, sz = 0; for (let k = 0; k < gi; k++) { sx += X[ids[k]]; sz += Zz[ids[k]]; }
        ba.push([y0 + 0.01, sx / gi, sz / gi]); bf.push([y0 + 0.01, (X[ids[gi]] + X[ids[gi - 1]]) / 2]);
      }
      if (ba.length < 4) throw new Error('sin hueco');
      const recta = (pts, j) => { let sy = 0, sv = 0, syy = 0, syv = 0; for (const p of pts) { sy += p[0]; sv += p[j]; syy += p[0] * p[0]; syv += p[0] * p[j]; } const m = pts.length, b = (m * syv - sy * sv) / (m * syy - sy * sy || 1); return [(sv - b * sy) / m, b]; };
      const [ax, bx] = recta(ba, 1), [az, bz] = recta(ba, 2), [fx, fb] = recta(bf, 1), xl = (y) => ax + bx * y, zl = (y) => az + bz * y, fr = (y) => Math.min(fx + fb * y, -0.07);
      let ybot = 1; for (let i = 0; i < n; i++) if (Y[i] < 0.45 && Y[i] > 0.25 && Math.abs(X[i] - xl(Y[i])) < 0.07 && X[i] < fr(Y[i]) && Math.abs(Zz[i] - zl(Y[i])) < 0.08) ybot = Math.min(ybot, Y[i]);
      const corte = 0.68, idx = geo.index ? geo.index.array : Array.from({ length: n }, (_, i) => i), cuerpo = [], brazo = [];
      for (let t = 0; t < idx.length; t += 3) { const a = idx[t], b = idx[t + 1], c = idx[t + 2], cy = (Y[a] + Y[b] + Y[c]) / 3, cx = (X[a] + X[b] + X[c]) / 3, cz = (Zz[a] + Zz[b] + Zz[c]) / 3;
        const es = cy < corte && cy > ybot - 0.02 && cx < fr(cy) && Math.abs(cx - xl(cy)) < 0.08 && Math.abs(cz - zl(cy)) < 0.09; (es ? brazo : cuerpo).push(a, b, c); }
      if (brazo.length < 60) throw new Error('brazo pequeño');
      /* punta alta (donde se une al hombro) y punta baja (la mano) del trozo cortado, y el UV de la manga junto al hombro */
      const vs = [...new Set(brazo)]; let y0 = 1, y1 = 0; for (const i of vs) { y0 = Math.min(y0, Y[i]); y1 = Math.max(y1, Y[i]); }
      const alta = [0, 0, 0], baja = [0, 0, 0], uv = [0, 0], U = geo.attributes.uv;
      for (const i of vs) { if (Y[i] > y1 - 0.04) { alta[0] += X[i]; alta[1] += Zz[i]; alta[2]++; if (U) { uv[0] += U.getX(i); uv[1] += U.getY(i); } } if (Y[i] < y0 + 0.04) { baja[0] += X[i]; baja[1] += Zz[i]; baja[2]++; } }
      const ox = alta[0] / alta[2], oz = alta[1] / alta[2], oy = y1 - 0.01, sy = Math.min(0.79, oy + 0.08), sxh = Math.min(ox + 0.015, -0.11);   // el hombro: a la altura de los hombros, en el borde del cuerpo (no fuera)
      const vx = baja[0] / baja[2] - ox, vy = y0 - oy, vz = baja[1] / baja[2] - oz;   // de la punta alta a la mano
      const mx = (x) => lado * x * h + xc, my = (y) => y * h + bb.min.y;
      const sub = (ix) => { const g = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(geo.attributes)) g.setAttribute(k, v); g.setIndex(ix); g.boundingBox = bb.clone(); g.computeBoundingSphere(); return g; };
      r = { cuerpo: sub(cuerpo), brazo: sub(brazo), S: new THREE.Vector3(mx(sxh), my(sy), oz * h), O: new THREE.Vector3(mx(ox), my(oy), oz * h), h, v: [lado * vx, vy, vz], uv: U ? [uv[0] / alta[2], uv[1] / alta[2]] : null, lado };
    } catch (e) { r = null; }
    brazosGeo.set(clave, r); return r;
  }
  function brazoPieza(o, hex) {   // reserva (si no se halla el brazo del modelo): del hombro derecho (x local negativa) a por encima de la cabeza; de partida cuelga oculto
    const a = o.userData.alto, piv = new THREE.Group(), manga = mangas[hex] || (mangas[hex] = new THREE.MeshLambertMaterial({ color: hex }));
    const c = new THREE.Mesh(new THREE.CylinderGeometry(a * 0.032, a * 0.04, a * 0.3, 7), manga); c.position.y = a * 0.15; piv.add(c);
    const fo = new THREE.Mesh(new THREE.CylinderGeometry(a * 0.022, a * 0.028, a * 0.15, 7), PIEL); fo.position.y = a * 0.37; piv.add(fo);
    const h = new THREE.Mesh(new THREE.SphereGeometry(a * 0.042, 8, 6), PIEL); h.position.y = a * 0.47; h.scale.set(0.8, 1.2, 0.55); piv.add(h);
    piv.position.set(-a * 0.16, a * 0.8, a * 0.01); piv.rotation.z = Math.PI; piv.visible = false; piv.userData = { r0: Math.PI, r1: 0.22 }; o.add(piv); return piv;
  }
  /* separa el brazo de la malla m y lo cuelga de un pivote en el hombro. eje 'z': de colgar a alzado (dir = ángulo con la vertical, hacia fuera);
     eje 'x': hacia delante (dir = ángulo desde «abajo» hacia delante, en el marco del cuerpo). La bola del hombro usa el mismo material,
     con el UV de la manga junto al hombro: mismo tono y misma luz que el modelo. pose(piv, u) lo lleva de colgar (0) a la postura (1) */
  function separarBrazo(m, lado, eje, dir) {
    const B = m && !Array.isArray(m.material) ? partirBrazo(m.geometry, lado) : null; if (!B) return null;
    m.geometry = B.cuerpo; const piv = new THREE.Group(), b = new THREE.Mesh(B.brazo, m.material); piv.position.copy(B.S); b.position.copy(B.S).negate(); b.castShadow = true; piv.add(b);
    let giro; if (eje === 'z') { const a0 = Math.atan2(B.v[1], B.v[0]), a1 = Math.atan2(Math.cos(dir), -B.lado * Math.sin(dir)); giro = a1 - a0; if (B.lado > 0) while (giro > 0) giro -= 2 * Math.PI; else while (giro < 0) giro += 2 * Math.PI; }   // sube por fuera
    else { const a0 = Math.atan2(B.v[2], B.v[1]), a1 = Math.atan2(Math.sin(dir), -Math.cos(dir)); giro = a1 - a0; while (giro > Math.PI) giro -= 2 * Math.PI; while (giro < -Math.PI) giro += 2 * Math.PI; }
    const sg = new THREE.SphereGeometry(B.h * 0.027, 10, 8); if (B.uv) { const U = sg.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, B.uv[0], B.uv[1]); }
    const hom = new THREE.Mesh(sg, m.material); hom.visible = false; hom.position.copy(B.S); hom.position.x += B.lado * B.h * 0.015; m.add(hom);   // el hombro, un poco hacia dentro: no sobresale
    piv.userData = { r0: 0, r1: giro, siempre: true, eje, b, hom, off0: B.S.clone().negate(), off1: B.O.clone().negate() }; m.add(piv); return piv;
  }
  function pose(piv, u, extra = 0) {   // u: 0 cuelga, 1 en su postura; la punta del brazo sube al hombro mientras gira
    const q = piv.userData, s = sstep(0, 1, u); piv.rotation[q.eje || 'z'] = q.r0 + (q.r1 - q.r0) * s + extra;
    if (q.b) { const g = q.grueso || 1, k = 1 + (g - 1) * s; q.b.scale.set(k, 1 + (k - 1) * 0.4, k); q.b.position.lerpVectors(q.off0, q.off1, s).multiply(q.b.scale); q.hom.visible = s > 0.15; }   // al alzarse, un poco más grueso (solo ese brazo) para que se lea de lejos
  }
  function brazoAlzado(o, hex) {   // el brazo derecho del modelo, que gira en el hombro (de colgar a alzado, 16° hacia fuera); si no se separa, la pieza de reserva
    let m = null; o.traverse((q) => { if (!m && q.isMesh) m = q; }); const p = separarBrazo(m, 1, 'z', 0.28); if (p) p.userData.grueso = 1.25; return p || brazoPieza(o, hex);
  }
  function iniciarAsamblea(d, a) {
    const G = globalThis.POLITEIA_MOTOR, D = G.datos, l = D.LEYES.find((y) => 'ley_' + y.id === a.id); if (!l) return false;
    cerrarDialogo(); quitarFoco(); ponerMapa(false); estado.destino = null; estado.queHablar = null; estado.sel = null; estado.hablando = null; solon.anda = false;
    const As = LUG.asamblea, T = { x: As.x, z: As.z - 3.5 }, grupo = new THREE.Group(); scene.add(grupo); const figs = [], cent = {};
    let semi = 11; const rnd = () => { semi = (semi * 16807) % 2147483647; return semi / 2147483647; };   // el corro sale igual cada vez
    for (const b of ['montana', 'llanura', 'costa']) {
      const n = D.VOTO.corro[b], [t0, t1] = GRUPO_ARCO[b], f0 = Math.ceil(n / 3), f1 = Math.ceil((n - f0) / 2), filas = [f0, f1, n - f0 - f1]; let k = 0, sx = 0, sz = 0;
      filas.forEach((m, fi) => { for (let j = 0; j < m; j++, k++) {
        const th = t0 + (t1 - t0) * ((j + [0.25, 0.5, 0.75][fi]) / m) + (rnd() - 0.5) * 0.05, r = 4.9 + fi * 1.25 + (rnd() - 0.5) * 0.25, x = T.x + Math.sin(th) * r, z = T.z + Math.cos(th) * r;
        const mods = GRUPO_MODS[b], o = figuraQuieta(mods[k % mods.length], x, z, 0, 0.93 + rnd() * 0.08); tenir(o, GRUPO_TINTE[b]); grupo.add(o);
        const yaw = Math.atan2(T.x - x, T.z - z) + (rnd() - 0.5) * 0.3, f = { o, x, z, y: o.position.y, yaw0: yaw, yaw, bando: b, brazo: brazoAlzado(o, GRUPO_MANGA[b]), alza: 0, si: false, fase: rnd() * 6 };
        o.rotation.y = yaw; figs.push(f); sx += x; sz += z; } });
      cent[b] = { x: sx / n, z: sz / n };
    }
    /* los oradores, delante de su grupo: Megacles es el de siempre (su cara); Licurgo y Pisístrato, figuras propias */
    const ors = (D.ORADORES[l.dilema] || []).map((od) => { const [t0, t1] = GRUPO_ARCO[od.bando], th = (t0 + t1) / 2, x = T.x + Math.sin(th) * 3.9, z = T.z + Math.cos(th) * 3.9, yaw = Math.atan2(T.x - x, T.z - z);
      const o = { ...od, th, x0: x, z0: z, x, z, yaw, dir: [(T.x - x) / 3.9, (T.z - z) / 3.9] };
      if (od.id === 'megacles') { o.p = megacles; o.guarda = { x: megacles.x, z: megacles.z, yaw: megacles.yaw }; megacles.x = x; megacles.z = z; megacles.yaw = yaw; megacles.estatico = true; }
      else { o.o = figuraQuieta(ORADOR_MOD[od.id] || 'cuestor', x, z, yaw, 1.0); grupo.add(o.o); }
      return o; });
    const guardaSolon = { x: solon.x, z: solon.z, yaw: solon.yaw }; solon.x = T.x + 1.3; solon.z = T.z + 0.2; solon.dy = 1.5;   /* Solón propone desde la tribuna, junto al heraldo */ solon.yaw = Math.atan2(cent.llanura.x - solon.x, cent.llanura.z - solon.z);
    for (const p of gente) if (p.nombre === 'Ciudadano') p.ocultaAsam = p.oculta = true;
    const Z = cam.asam = { d, a, l, T, grupo, figs, cent, ors, guardaSolon, tt: 0, fase: 'corro', i: 0, gi: 0, v: null, si: 0, no: 0, centro: { x: T.x, z: T.z + 5.9 }, vista: { x: T.x, z: T.z + 3.2 }, durCorro: API.asamCorroS, durOrador: API.asamOradorS, durSolon: API.asamSolonS, durGrupo: API.asamGrupoS, durResultado: API.asamResultadoS };
    Z.hombro = cam.hombro; cam.hombro = 0; R.classList.add('pa-on'); const c = $('asam'); c.hidden = false; c.querySelector('.pa-args').innerHTML = ''; c.querySelector('.pa-cuenta').textContent = ''; $('avisos').style.display = 'none';
    asamTexto('La Asamblea vota', 'Solón propone: «' + gl(l.nombre) + '». Hablan las tres casas.');
    return Z;
  }
  function asamTexto(t, l) { const c = $('asam'), b = c.querySelector('.pa-franja b'), p = c.querySelector('.pa-franja p'); if (b.textContent !== t) b.textContent = t; if (p.textContent !== l) p.textContent = l; }
  function asamArgs() {   // tres opciones grandes: qué dice Solón y a quién convence (signos del motor, D.VOTO.arg)
    const D = globalThis.POLITEIA_MOTOR.datos, V = D.VOTO.arg, nom = (bs) => bs.map((b) => BANDO_CORTO[b]).join(' y ');
    const h = D.ARGUMENTOS.map((g) => { const w = V[g.id] || {}, si = Object.keys(w).filter((b) => BANDO_CORTO[b] && w[b] > 0), no = Object.keys(w).filter((b) => BANDO_CORTO[b] && w[b] < 0);
      const quien = si.length ? 'Convence a ' + nom(si) + (no.length ? ' · enfada a ' + nom(no) : '') : 'Un poco a todos · más si la ciudad es piadosa';
      return `<button type="button" data-arg="${g.id}"><b>${html(gl(g.texto))}</b><i>«${html(gl(g.frase))}»</i><small>${html(quien)}</small></button>`; }).join('');
    $('asam').querySelector('.pa-args').innerHTML = h; asamTexto('Solón, elige tu argumento', 'Cada grupo vota según le hables.');
  }
  function elegirArg(arg) {
    const Z = cam.asam, G = globalThis.POLITEIA_MOTOR; if (!Z || Z.fase !== 'argumento' || !G) return false;
    const D = G.datos, g = D.ARGUMENTOS.find((x) => x.id === arg); if (!g) return false;
    const M = ultM, d = Z.d, a = Z.a; Z.pre = { r0: G.resumen(M), ini0: ini, est0: M.estacion, anio0: M.anio, n0: M.cronica.length };
    hechas.add(claveHecha(d.id, a.id)); if (API.rngVoto != null) M.rng = API.rngVoto | 0;   // pruebas: la semilla del azar de la votación
    G.jugar(M, a.id, { arg }); const r = G.resumen(M); Z.v = r.votacion; Z.arg = g;
    const quedan = []; for (const b of ['montana', 'llanura', 'costa']) { const gr = Z.v && Z.v.grupos.find((x) => x.bando === b), fs = Z.figs.filter((f) => f.bando === b); const orden = fs.slice().sort((p, q) => p.fase - q.fase); orden.forEach((f, k) => { f.si = !!gr && k < gr.si; }); quedan.push(fs); }
    $('asam').querySelector('.pa-args').innerHTML = ''; Z.fase = 'solon'; Z.tt = 0; solon.gest = { tipo: 'brazos', t0: estado.t, dur: 1.6 }; estado.hablando = solon;
    asamTexto('Solón · habla ' + (arg === 'pobres' ? 'a los pobres' : arg === 'ricos' ? 'a los ricos' : 'de los dioses'), '«' + gl(g.frase) + '»');
    return true;
  }
  function asamCam(foco, d, el, az, dt, v = 2.2) { if (innerWidth > innerHeight) { d /= 1.25; el /= 0.8; const k = -d * 0.3; foco = { x: foco.x + Math.cos(az) * k, z: foco.z - Math.sin(az) * k }; }   /* tumbado: el corro, a la derecha de las tarjetas */ cam.foco = foco;   /* tumbado, el mismo encuadre que de pie (el bucle aleja y baja la cámara en horizontal) */ const k = 1 - Math.exp(-dt * v); cam.d += (d - cam.d) * k; cam.el += (el - cam.el) * k; cam.az += difAng(az, cam.az) * k; }
  function pasoAsam(dt) {
    const Z = cam.asam; Z.tt += dt; if (API.asamAlto != null && Z.tt > API.asamAlto && !Z.salta) Z.tt = API.asamAlto; Z.salta = false;   /* pruebas: la escena se detiene en ese segundo de cada fase */ const t = Z.tt, T = Z.T;
    const tw = estado.t; for (const f of Z.figs) { f.o.rotation.y = f.yaw = f.yaw + difAng(f.yaw0, f.yaw) * (1 - Math.exp(-dt * 3)); f.o.rotation.x = 0; f.o.rotation.z = 0; f.o.position.y = f.y; }
    for (const o of Z.ors) { if (o.o) { o.o.position.set(o.x, Hp(o.x, o.z), o.z); o.o.rotation.set(0, o.yaw, 0); } else { o.p.x = o.x; o.p.z = o.z; o.p.yaw = o.yaw; } }
    if (Z.fase === 'corro') {
      asamCam(Z.vista, API.asamD, 0.78, Math.PI - 0.15, dt);
      if (t >= Z.durCorro) { if (Z.ors.length) { Z.fase = 'orador'; Z.i = 0; } else { Z.fase = 'argumento'; asamArgs(); } Z.tt = 0; }
    } else if (Z.fase === 'orador') {
      const o = Z.ors[Z.i], s = sstep(0, 0.9, t), ade = 0.7 * s; o.x = o.x0 + o.dir[0] * ade; o.z = o.z0 + o.dir[1] * ade;
      if (o.o) { const b = Math.sin(t * 5.3) * 0.06; o.o.position.set(o.x, Hp(o.x, o.z) + Math.abs(b) * 0.3, o.z); o.o.rotation.set(0.07 + b, o.yaw, 0.05 * Math.sin(t * 2.9)); } else estado.hablando = o.p;
      const fx = o.x + (Z.centro.x - o.x) * 0.1, fz = o.z + (Z.centro.z - o.z) * 0.1; asamCam({ x: fx, z: fz }, 7.5, 0.48, Math.PI + o.th + (o.th < 0 ? -0.38 : 0.38), dt, 4);
      asamTexto(o.nombre + ' · de ' + BANDO_CORTO[o.bando] + ' · ' + (o.postura === 'favor' ? 'a favor' : 'en contra'), '«' + gl(o.frase) + '»');
      if (t > 0.8) for (const f of Z.figs) {   // su grupo se vuelve hacia él y asiente; la Montaña niega con la cabeza a los que hablan en contra
        const u = t - 0.8 - f.fase * 0.05;
        if (f.bando === o.bando) { f.yaw0 = Math.atan2(o.x - f.x, o.z - f.z); f.o.rotation.x = 0.16 * Math.max(0, Math.sin(u * 5)); f.o.position.y = f.y + 0.06 * Math.max(0, Math.sin(u * 5 + 1)); }
        else if (f.bando === 'montana' && o.postura === 'contra') f.o.rotation.z = 0.1 * Math.sin(u * 7) * (u > 0 ? 1 : 0);
        else f.yaw0 = Math.atan2(o.x - f.x, o.z - f.z) * 0.5 + Math.atan2(T.x - f.x, T.z - f.z) * 0.5;
      }
      if (t >= Z.durOrador) { if (!o.o) estado.hablando = null; Z.i++; Z.tt = 0; for (const f of Z.figs) f.yaw0 = Math.atan2(T.x - f.x, T.z - f.z); for (const q of Z.ors) { q.x = q.x0; q.z = q.z0; }
        if (Z.i >= Z.ors.length) { Z.fase = 'argumento'; asamArgs(); } }
    } else if (Z.fase === 'argumento') asamCam(Z.vista, API.asamD, 0.78, Math.PI - 0.15, dt);
    else if (Z.fase === 'solon') {
      asamCam({ x: solon.x + (Z.centro.x - solon.x) * 0.5, z: solon.z + (Z.centro.z - solon.z) * 0.5 }, 12, 0.45, Math.PI - 0.55, dt);
      if (t >= Z.durSolon) { estado.hablando = null; Z.fase = 'voto'; Z.gi = 0; Z.tt = 0; Z.si = Z.no = 0; }
    } else if (Z.fase === 'voto') {
      const b = ['montana', 'llanura', 'costa'][Z.gi], fs = Z.figs.filter((f) => f.bando === b), gr = Z.v.grupos.find((x) => x.bando === b);
      { const cb = Z.cent[b], cz = API.asamCercaD, azv = Math.PI + Math.atan2(cb.x - T.x, cb.z - T.z) * 0.9;   /* de pie, alta y lejos: su grupo y los vecinos (≥ 20 en cuadro); pruebas: asamCercaD, de cerca */
        if (cz) asamCam({ x: cb.x, z: cb.z }, cz, 0.22, azv, dt, 8); else asamCam({ x: cb.x * 0.4 + Z.vista.x * 0.6, z: cb.z * 0.4 + Z.vista.z * 0.6 }, 19.5, 0.76, azv, dt); }
      /* PN10c: por grupo, en este orden: bajan las manos del grupo anterior (con su rótulo aún) → rótulo del grupo nuevo → se alzan sus manos y el número sube */
      const ant = Z.gi > 0 ? ['montana', 'llanura', 'costa'][Z.gi - 1] : null, bajando = ant && t < 0.6;
      if (ant) for (const f of Z.figs) if (f.bando === ant) f.alza = Math.min(f.alza, 1 - clamp(t / 0.5, 0, 1));
      fs.slice().sort((p, q) => p.fase - q.fase).forEach((f, k) => { if (!f.si) return; const u = clamp((t - 0.7 - k * 0.12) / 0.5, 0, 1); f.alza = Math.max(f.alza, u); });
      const si0 = Z.v.grupos.slice(0, Z.gi).reduce((n, g) => n + g.si, 0), no0 = Z.v.grupos.slice(0, Z.gi).reduce((n, g) => n + g.no, 0), siG = fs.filter((f) => f.alza > 0.9).length;
      Z.si = si0 + siG; Z.no = no0 + (t > Z.durGrupo * 0.75 ? gr.no : 0);
      if (bajando) { const ga = Z.v.grupos.find((x) => x.bando === ant), na = Z.figs.filter((f) => f.bando === ant).length; asamTexto(BANDO_NOM[ant] + ': ' + ga.si + (ga.si === 1 ? ' mano' : ' manos') + ' de ' + na, 'Quien vota sí alza la mano. Se cuentan.'); }
      else asamTexto(BANDO_NOM[b] + ': ' + siG + (siG === 1 ? ' mano' : ' manos') + ' de ' + fs.length, 'Quien vota sí alza la mano. Se cuentan.');
      $('asam').querySelector('.pa-cuenta').textContent = 'Sí ' + Z.si + ' · No ' + Z.no;
      if (t >= Z.durGrupo) { Z.gi++; Z.tt = 0; if (Z.gi >= 3) { Z.fase = 'resultado'; Z.si = Z.v.si; Z.no = Z.v.no; $('asam').querySelector('.pa-cuenta').textContent = 'Sí ' + Z.si + ' · No ' + Z.no; } }
    } else if (Z.fase === 'resultado') {
      asamCam(Z.vista, API.asamD, 0.78, Math.PI - 0.15, dt); const sale = Z.v.sale, mundo = (G0() || {}).mundo || {};
      for (const f of Z.figs) if (f.si) f.alza = Math.max(f.alza, clamp(t / 0.6, 0, 1));   // PN10c: al final, todos los del sí alzan la mano a la vez
      const lin = sale ? (Z.l.mundo && Z.l.mundo.horoi === 'arrancados' ? 'Los campesinos arrancarán los mojones (horoi) de sus campos.' : 'La ley queda en pie.') : 'Los mojones (horoi) siguen en los campos. La Montaña te da la espalda.' + (mundo.timonVendido ? ' Timón será vendido.' : '');
      asamTexto(sale ? 'La ley sale' : 'La ley no sale', gl(lin)); $('asam').classList.toggle('pa-no', !sale); $('asam').classList.toggle('pa-si', sale);
      if (!sale) for (const f of Z.figs) if (f.bando === 'montana' && t > 1) f.yaw0 = Math.atan2(T.x - f.x, T.z - f.z) + Math.PI;   // le dan la espalda
      if (t >= Z.durResultado) finAsamblea();
    }
    for (const f of Z.figs) { if (!f.brazo) continue; const u = f.alza, q = f.brazo.userData; f.brazo.visible = q.siempre || u > 0.02; pose(f.brazo, u, u >= 1 ? 0.05 * Math.sin(tw * 2.4 + f.fase) : 0); }
  }
  const G0 = () => { const G = globalThis.POLITEIA_MOTOR; return G && ultM ? G.resumen(ultM) : null; };
  function quitarAsamblea() {
    const Z = cam.asam; if (!Z) return null; cam.asam = null; cam.hombro = Z.hombro; scene.remove(Z.grupo); cam.foco = null; const c = $('asam'); c.hidden = true; c.classList.remove('pa-no', 'pa-si'); R.classList.remove('pa-on');
    for (const o of Z.ors) if (o.p) { o.p.x = o.guarda.x; o.p.z = o.guarda.z; o.p.yaw = o.guarda.yaw; }
    for (const p of gente) if (p.ocultaAsam) { p.ocultaAsam = false; p.oculta = false; }
    if (estado.hablando && estado.hablando !== solon) estado.hablando = null; solon.dy = 0; solon.x = Z.guardaSolon.x; solon.z = Z.guardaSolon.z; solon.yaw = Z.guardaSolon.yaw; cam.tx = solon.x; cam.tz = solon.z;
    return Z;
  }
  function finAsamblea() {   // vuelve a la ciudad: el heraldo dice el resultado (o se cierra la estación si era el último rato)
    const Z = quitarAsamblea(); if (!Z) return; API.asambleasVistas = (API.asambleasVistas || 0) + 1; if (!Z.v) return; guiaDecide(Z.d.id);   // PN10b: votada la ley, la guía ya no manda al heraldo
    const sigue = () => { alHombro(); dialogo = { p: Z.d.p, v: Z.d.v, id: Z.d.id, acts: Z.d.acts, t0: performance.now() }; estado.hablando = Z.d.p; encuadre(Z.d.p, true); trasDecidir(dialogo, Z.a, Z.pre); };
    const mu = (G0() || {}).mundo || {};   // PN10c: si salió la ley de los horoi, la cámara pasa por los campos (piedras cayendo) y por el muelle (rescatados) antes de devolver el control
    /* PN10b (CA16 · CA23): 1) los campos: la cámara llega, se para, y entonces los campesinos tumban las piedras; 2) el muelle: atraca el barco
       y bajan los cinco rescatados; 3) la primera vez, el ágora con la ley en su axon. Sin guía ni avisos durante el paseo */
    ponerSenales(mu.senales || []); const par = [], axNuevo = Z.v.sale && axGrupo.children.some((g) => g.userData.tipo === 'axon') && !(ultM && (ultM.glosas || []).includes('rotulo:axones'));
    if (Z.v.sale && mu.horoi === 'arrancados' && campesinos.length) { const pts = ptsHoroi(), fx = pts.reduce((a, p) => a + p.x, 0) / pts.length, fz = pts.reduce((a, p) => a + p.z, 0) / pts.length;
      iniciarCaida(1.2); const dC = innerWidth > innerHeight ? 7.5 : 13.5;   /* tumbado cabe más a lo ancho: más cerca */ par.push({ x: fx, z: fz, az: azLibre(fx, fz, dC, 0.5, pts, -Math.PI / 2 - CAMPOS[0].r + 0.2), d: dC, el: 0.5, s: 1.2 + API.caidaS + 0.3, quieta: true, nombre: 'campos' }); }
    if (Z.v.sale && mu.rescatados && barcoRes) par.push({ x: 0.3, z: 42, az: azLibre(0.3, 42, 19, 0.62, [{ x: 2.3, y: 1, z: 44 }, { x: 2.3, y: 1, z: 46 }].concat(rescatados.map((p) => ({ x: p.x0, y: 1, z: p.z0 }))), Math.PI - 0.6), d: 19, el: 0.62, s: 6, quieta: true, nombre: 'muelle',
      ini: () => { barcoRes.visible = true; for (const p of rescatados) p.oculta = true; rotuloPaseo('Vuelven 5 atenienses vendidos como esclavos'); },
      cada: (t) => { barcoRes.position.z = 44 + 9 * (1 - sstep(0, 1, t / 2.6)); rescatados.forEach((p, i) => { const u = sstep(0, 1, (t - 2.6 - i * 0.4) / 1.1); p.oculta = u <= 0; p.x = lerp(1.0, p.x0, u); p.z = lerp(44 - i * 0.4, p.z0, u); }); } });
    if (axNuevo) { const g = axGrupo.children.find((g) => g.userData.tipo === 'axon'); par.push({ x: g.position.x, z: g.position.z, az: 0.25, d: 3.6, el: 0.22, dy: 0, s: 4.5, quieta: true, nombre: 'axon',
      ini: () => { rotuloPaseo('Las leyes de Solón, en tablas de madera (axones)'); if (ultM) ultM.glosas = [...(ultM.glosas || []), 'rotulo:axones']; } }); }
    if (par.length) { R.classList.add('pa-on'); const hombro = cam.hombro; cam.hombro = 0; cam.paseo = { par, tt: 0, i: -1, sigue: () => { cam.hombro = hombro; rotuloPaseo(''); if (barcoRes) barcoRes.position.z = 44; for (const p of rescatados) { p.x = p.x0; p.z = p.z0; } if (!cam.asam) R.classList.remove('pa-on'); sigue(); } }; return; }
    sigue();
  }
  /* ---------------- PN11 (CA17 · E13): la guerra por Salamina, en el mundo ----------------
     Verano de 594: Solón, con gorro de viaje, sube a la piedra del heraldo y recita; la gente se arremolina. Luego se decide en el
     puerto (diálogo del capitán) y la decisión se ve en la bahía: naves que zarpan del Falero y vuelven (hoguera de victoria en
     Salamina, o velas megarenses y menos barcos), embajadores y bandera de nadie, o velas megarenses y puestos con menos grano.
     Versos: paráfrasis nuestra de Solón, fr. 1–3 West (dominio público), que solo conserva Plutarco, Solón 8. Dictamen: probable.
     Los 500 voluntarios: Plutarco, Solón 9 (probable). */
  const SAL_VERSOS = ['Vengo como heraldo de la amable Salamina: os traigo un canto, no un discurso.',
    'Ojalá fuera de Folegandros o de Sicino, y no ateniense: dirán «ese es de los que dejaron Salamina».',
    '¡Vamos a Salamina, a luchar por la isla deseada, y a quitarnos esta vergüenza!'];
  const SAL_GLOSA = 'Una ley castigaba con la muerte proponer otra vez la guerra. Solón se finge loco.';
  const SAL_O = (() => { const ang = -0.59, r = 0.76, u = r * Math.cos(ang), v = r * Math.sin(ang), k = Math.max(0, 1 - r / (1 + 0.18 * Math.sin(ang * 3 + 1.3) + 0.1 * Math.sin(ang * 7 + 2.6)));
    return { x: -470 + u * 230, z: 210 + v * 120, y: Math.max(0.5, 70 * Math.pow(k, 1.3) * 0.9 - 0.5 + Math.min(1, k * 14) * 0.6) }; })();   /* la orilla de Salamina que mira al Falero (misma fórmula que isla()) */
  const SAL_F = { x: -1, z: 54 }, salDir = (() => { const dx = SAL_O.x - SAL_F.x, dz = SAL_O.z - SAL_F.z, l = Math.hypot(dx, dz); return { x: dx / l, z: dz / l, l }; })();
  const salPunto = (u, lado = 0) => ({ x: SAL_F.x + salDir.x * salDir.l * u - salDir.z * lado, z: SAL_F.z + salDir.z * salDir.l * u + salDir.x * lado });
  const SAL_AZ = Math.atan2(-salDir.x, -salDir.z);   /* la cámara, del lado del Falero mirando a la isla */
  const SAL_MUELLE = { x: -3, z: 50.5 };   /* sobre el espigón del Falero (enMuelle), cerca de la punta: Salamina delante, sin casas */
  let salM = null, gorro = null;
  function salBarco(rojo) { const o = barcos[0].obj.clone(true); o.visible = true; if (rojo) o.rotation.set(0, 0, 0); o.scale.setScalar(rojo ? 1 : 0.4); scene.add(o);
    if (rojo) {   /* vela megarense, roja. PN12: mástil propio (el del modelo no se ve de lejos) y la vela de cara al Falero; nave a escala 1 para que se vea desde el espigón */
      const mat = new THREE.MeshLambertMaterial({ color: 0x5e3d22 }), mas = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 15, 6), mat); mas.position.set(0, 8, 0); o.add(mas);
      const vela = new THREE.Mesh(new THREE.PlaneGeometry(10, 7.5), new THREE.MeshLambertMaterial({ color: 0xa8281c, side: THREE.DoubleSide })); vela.position.set(0, 10.5, 0); o.add(vela); o.userData.vela = vela; }
    return o; }
  function crearSalMundo() {
    if (salM || !barcos.length || !glbs.cuestor) return salM;
    const g = new THREE.Group(); scene.add(g); const O = SAL_O;
    /* hoguera de victoria: pira, llamas (destellos aditivos) y una columna de humo que se ve desde el Falero */
    const hog = new THREE.Group(); hog.position.set(O.x, O.y, O.z); g.add(hog);
    const pira = new THREE.Mesh(new THREE.ConeGeometry(4.5, 6, 7), new THREE.MeshLambertMaterial({ color: 0x3e2a18 })); pira.position.y = 3; hog.add(pira);
    const fuegoTex = discoTex('255,170,60', 1), llamas = [];
    for (const [y, k, c] of [[6, 11, 0xff6a18], [7, 8, 0xffa838], [8.5, 5, 0xffe9a0], [11, 6, 0xff8a28]]) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fuegoTex, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.position.y = y; s.scale.setScalar(k); s.renderOrder = 6; hog.add(s); llamas.push({ s, k, y }); }
    const humoS = []; for (let i = 0; i < 18; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: humoTex, transparent: true, depthWrite: false, opacity: 0, fog: false })); s.renderOrder = 5; hog.add(s); humoS.push({ s, t: i / 18 * 9, j: Math.sin(i * 7.3) }); }
    /* velas megarenses en la bahía */
    const velas = [[0.5, -38], [0.6, 30], [0.7, -8]].map(([u, l]) => { const o = salBarco(true), p = salPunto(u, l); o.position.set(p.x, -0.4, p.z); o.rotation.y = SAL_AZ + 0.4; if (o.userData.vela) o.userData.vela.rotation.y = -0.4; o.userData.p = p; g.add(o); return o; });
    /* bandera de nadie: un mástil alto con un paño blanco en la orilla */
    const bandera = new THREE.Group(); bandera.position.set(O.x + 6, O.y, O.z - 4); g.add(bandera);
    const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 26, 6), new THREE.MeshLambertMaterial({ color: 0x5a3b22 })); mastil.position.y = 13; bandera.add(mastil);
    const pano = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshBasicMaterial({ color: 0xf6f2e6, side: THREE.DoubleSide, fog: false })); pano.position.set(7, 21, 0); pano.rotation.y = SAL_AZ - Math.PI / 2; bandera.add(pano);
    /* embajadores en el muelle, mirando al mar */
    const emb = [figuraQuieta('cuestor', -3.4, 48.6, 0.2, 0.98), figuraQuieta('censor', -2.2, 47.9, -0.1, 0.98)]; for (const o of emb) g.add(o);
    salM = { g, hog, llamas, humoS, velas, bandera, pano, emb }; salSenales(null); return salM;
  }
  function salSenales(est, mu = {}) {   // lo que QUEDA en el mundo según mundo.salamina
    if (!salM) return; salM.hog.visible = est === 'hoguera'; const megara = est === 'velas_megarenses' || est === 'megara';
    for (const v of salM.velas) v.visible = megara; salM.bandera.visible = est === 'de_nadie'; for (const o of salM.emb) o.visible = (mu.embajadores || 0) > 0;
  }
  function salMundoDe(mu) {   // desde aplicarMotor: señales, un barco menos en el puerto si Mégara manda en la bahía, y menos grano en los puestos
    if (!crearSalMundo()) return; const e = mu.salamina || null; salSenales(e, mu);
    if ((e === 'velas_megarenses' || e === 'megara') && barcos[2]) barcos[2].obj.visible = false;
    if (mu.granoCaro) generoGrupos.forEach((gr, i) => { if (i % 2) gr.visible = false; });
  }
  function pasoSalMundo(dt) {
    if (!salM) crearSalMundo(); if (!salM) return; const t = estado.t;
    if (salM.hog.visible) { for (const L of salM.llamas) { const f = 1 + 0.18 * Math.sin(t * 11 + L.y) + 0.1 * Math.sin(t * 23 + L.k); L.s.scale.set(L.k * f * 0.7, L.k * f * 1.6, 1);   /* llamas altas y estrechas, sin halo redondo */ L.s.position.y = L.y + 0.6 * Math.sin(t * 7 + L.k); }
      for (const h of salM.humoS) { h.t = (h.t + dt) % 9; const u = h.t / 9; h.s.position.set(u * u * 22 + h.j * 3, 12 + u * 70, -u * 6); h.s.scale.setScalar(7 + u * 30); h.s.material.color.copy(humoBajo).lerp(humoAlto, u * 0.8); h.s.material.opacity = 0.85 * Math.min(1, u / 0.08) * Math.pow(1 - u, 1.2); } }
    for (const v of salM.velas) if (v.visible) { v.position.y = -0.4 + 0.25 * Math.sin(t * 1.3 + v.userData.p.x); v.rotation.z = 0.03 * Math.sin(t * 1.1 + v.userData.p.z); }
    if (!cam.sal && !cam.asam && !cam.salto && !cam.relevo && !cam.paseo && !cam.vuelo && !cam.mapa && !dialogo && !guiaPaso && introI < 0 && ultM && !ultM.fin && ultM.paso === 1 && !(ultM.dilemas || {}).salamina
      && !(ultM.glosas || []).includes('escena:salamina') && Math.hypot(solon.x - LUG.asamblea.x, solon.z - LUG.asamblea.z) < 14) iniciarRecita();   /* CA17: en el verano de 594, al llegar a la Asamblea */
  }
  /* ---------------- PN11 (CA21 · CA22): la peste y la guerra se ven en la ciudad ----------------
     Peste: tres piras de leña en las afueras, tras el santuario, con columnas de humo oscuro (el mismo humo de bocanadas suaves que
     las casas y la hoguera de Salamina, más oscuro y más alto), y el santuario cerrado: cordón con ramas delante de la puerta y dos
     cuervos posados. Guerra: ocho hoplitas que patrullan en grupo entre la puerta y el ágora, y tres fuegos de vigía en los montes
     del borde. Todo sale con la crisis abierta en el motor y se va al cerrarse. Sin reglas nuevas: solo se lee resumen(M).crisis.
     Las piras de cadáveres en la peste: Tucídides 2.52 (la peste de Atenas, 430 a.C.; aquí, licencia de juego en tiempos de Solón).
     Fuegos de vigía (phryktoriai): Esquilo, Agamenón 281–316; Tucídides 2.94. Hoplitas con escudo redondo y lanza: época arcaica. */
  const LENA = new THREE.MeshLambertMaterial({ color: 0x4a3220 }), fuegoCr = discoTex('255,170,60', 1);
  const humoPesteBajo = new THREE.Color(0x3c3834), humoPesteAlto = new THREE.Color(0xa7a29b);   // PN11: el humo de las casas y de los vigías, algo más oscuro abajo (gris medio) y aclarándose al subir
  function fogata(x, z, k, oscuro) {   // pira de troncos cruzados, llamas altas y una columna de humo que sube y se tuerce con el viento
    const g = new THREE.Group(), y = H(x, z); g.position.set(x, y, z); scene.add(g);
    const tronco = new THREE.CylinderGeometry(0.16, 0.18, 2.4, 6).rotateZ(Math.PI / 2);
    for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(tronco, LENA); m.position.set(0, 0.2 + c * 0.32, (i - 1.5) * 0.5); m.rotation.y = c % 2 ? Math.PI / 2 : 0; m.castShadow = true; g.add(m); }
    g.scale.setScalar(k); const llamas = [], humo = [];
    for (const [yy, kk, c] of [[1.6, 2.2, 0xff6a18], [2.0, 1.6, 0xffa838], [2.5, 1.0, 0xffe9a0]]) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fuegoCr, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.position.y = yy; s.renderOrder = 6; g.add(s); llamas.push({ s, k: kk, y: yy }); }
    for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: humoTex, transparent: true, depthWrite: false, opacity: 0, fog: false })); s.renderOrder = 5; s.material.rotation = i * 2.4; g.add(s); humo.push({ s, t: i / 26 * 10, j: Math.sin(i * 7.3 + x), a: 0.55 + 0.45 * Math.abs(Math.sin(i * 3.1 + x)) }); }
    return { g, llamas, humo, oscuro, x, y, z, k };
  }
  function pasoFogata(f, t, dt) {
    for (const L of f.llamas) { const q = 1 + 0.18 * Math.sin(t * 11 + L.y * 3) + 0.1 * Math.sin(t * 23 + L.k); L.s.scale.set(L.k * q * 0.7, L.k * q * 1.6, 1); L.s.position.y = L.y + 0.15 * Math.sin(t * 7 + L.k); }
    const bajo = f.oscuro ? humoPesteBajo : humoBajo, alto = f.oscuro ? humoPesteAlto : humoAlto;
    if (f.oscuro) {   /* PN11: piras, columna estrecha de bocanadas sueltas que sube, se ensancha, se aclara y se deshace; nunca una masa opaca */
      for (const h of f.humo) { h.t = (h.t + dt * 1.2) % 10; const u = h.t / 10; h.s.position.set(-u * u * 4 + h.j * 0.9 * u + 0.25 * Math.sin(t * 0.9 + h.j * 5) * u, 2.4 + u * 12, -u * 1.5 + h.j * 0.5 * u); h.s.scale.setScalar(1.5 + Math.pow(u, 0.8) * 6 + (h.j + 1) * 0.4);
        h.s.material.rotation += dt * 0.25 * h.j; h.s.material.color.copy(bajo).lerp(alto, Math.min(1, u * 1.2)); h.s.material.opacity = Math.min(1, 1.05 * h.a) * Math.min(1, u / 0.06) * Math.pow(1 - u, 1.05); }
      return; }
    for (const h of f.humo) { h.t = (h.t + dt) % 10; const u = h.t / 10; h.s.position.set(-u * u * 6 + h.j * 0.6 * u, 2.6 + u * 17, -u * 2 + h.j * 0.4 * u); h.s.scale.setScalar(2.6 + Math.pow(u, 0.7) * 8 + (h.j + 1) * 0.4);
      h.s.material.color.copy(bajo).lerp(alto, Math.min(1, u * 1.3)); h.s.material.opacity = Math.min(1, u / 0.05) * Math.pow(1 - u, 0.9); }
  }
  let crisisM = null;
  const RUTA_HOP = [[29, 8.5], [24, 6.5], [19, 6.8], [14, 6.2], [9.5, 7.5], [14, 6.2], [19, 6.8], [24, 6.5]];   // ida y vuelta entre la puerta y el ágora, por la calle de tu casa
  const rutaHop = (() => { const L = [0]; for (let i = 1; i <= RUTA_HOP.length; i++) { const a = RUTA_HOP[i - 1], b = RUTA_HOP[i % RUTA_HOP.length]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); } return L; })();
  function puntoHop(s) { const T = rutaHop[rutaHop.length - 1]; s = ((s % T) + T) % T; let i = 0; while (rutaHop[i + 1] < s) i++; const a = RUTA_HOP[i], b = RUTA_HOP[(i + 1) % RUTA_HOP.length], u = (s - rutaHop[i]) / (rutaHop[i + 1] - rutaHop[i]); return { x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) }; }
  function crearCrisisMundo() {
    if (crisisM || !solon || !UN.getUnit('hoplitas')) return crisisM; const S = LUG.santuario, yS = Hsan;
    const piras = [[7.5, -3, 1.45], [13, -11, 1.35], [-8, -14, 1.55]].map(([dx, dz, k]) => fogata(S.x + dx, S.z + dz, k, true));
    /* el santuario cerrado: dos postes, una cuerda y ramas colgadas delante de la puerta; dos cuervos posados en los postes */
    const cierre = new THREE.Group(); cierre.position.set(S.x, yS, S.z + 7.4); scene.add(cierre);
    const palo = new THREE.CylinderGeometry(0.09, 0.11, 1.7, 6), cuerda = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 7.2, 5).rotateZ(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x8a6a3e }));
    for (const sx of [-3.6, 3.6]) { const m = new THREE.Mesh(palo, PORRA); m.position.set(sx, 0.85, 0); m.castShadow = true; cierre.add(m); }
    cuerda.position.y = 1.35; cierre.add(cuerda); const barra = cuerda.clone(); barra.position.y = 0.7; cierre.add(barra);
    const hoja = new THREE.MeshLambertMaterial({ color: 0x4d5a2e }), rama = new THREE.ConeGeometry(0.14, 0.7, 5);
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(rama, hoja); m.position.set(-3.2 + i * 0.8, 0.95, 0.05); m.rotation.set(Math.PI, 0, (i % 2 ? 0.5 : -0.45)); cierre.add(m); }
    for (const r of [0.62, -0.62]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.0, 0.08), PORRA); m.position.set(0, 1.25, -1.2); m.rotation.z = r; m.castShadow = true; cierre.add(m); }   // dos tablas en aspa: la puerta, atrancada
    const negro = new THREE.MeshLambertMaterial({ color: 0x151515 }), pico = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });
    for (const [sx, gy] of [[-3.6, 0.6], [3.6, -0.9]]) { const c = new THREE.Group(); c.position.set(sx, 1.78, 0); c.rotation.y = gy; cierre.add(c);
      const cu = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), negro); cu.scale.set(0.8, 0.85, 1.5); cu.position.y = 0.13; c.add(cu);
      const ca = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), negro); ca.position.set(0, 0.3, 0.2); c.add(ca);
      const pi = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.14, 5).rotateX(Math.PI / 2), pico); pi.position.set(0, 0.29, 0.33); c.add(pi);
      const co = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 4).rotateX(-Math.PI / 2 - 0.4), negro); co.position.set(0, 0.1, -0.3); c.add(co); }
    /* la guerra: fuegos de vigía en los montes del borde y una patrulla de ocho hoplitas */
    const oeste = (() => { let m = null; for (let L = 120; L <= 175; L += 11) for (let a = 3.42; a <= 3.56; a += 0.035) { const x = 48 + Math.cos(a) * L, z = 15 + Math.sin(a) * L, h = H(x, z); if (!m || h > m[2]) m = [x, z, h]; } return m; })();   /* PN11 (E22): el monte más alto en la línea de la calle, mirando al oeste */
    const vigias = [[oeste[0], oeste[1]], [18, -134], [78, -112]].map(([x, z]) => fogata(x, z, 2.6, false));
    const hop = []; for (let i = 0; i < 8; i++) { const p = persona('hoplitas', '#8a2a1c', RUTA_HOP[0][0], RUTA_HOP[0][1], 0.45, 'Hoplita'); if (!p) break; p.patrulla = true; p.oculta = true; p.fila = i >> 1; p.lado = i % 2 ? 1 : -1; hop.push(p); }
    crisisM = { piras, cierre, vigias, hop, s: 0, peste: false, guerra: false }; return crisisM;
  }
  function crisisMundoDe(r) {   // desde aplicarMotor
    if (!crearCrisisMundo()) return; const C = crisisM; C.peste = r.crisis.some((c) => c.tipo === 'peste'); C.guerra = r.crisis.some((c) => c.tipo === 'guerra') || !!(r.suceso && r.suceso.escena === 'maraton');   /* PN12 (CA19): en 490 los hoplitas salen por la puerta hacia Maratón (Heródoto 6.102–117, histórico) */
    for (const f of C.piras) f.g.visible = C.peste; C.cierre.visible = C.peste; if (sacerdote) sacerdote.yaw = C.peste ? 0.4 : -0.4;   // el sacerdote, fuera del cordón, de espaldas al templo
    for (const f of C.vigias) f.g.visible = C.guerra; for (const p of C.hop) p.oculta = !C.guerra;
  }
  function pasoCrisisMundo(dt) {
    if (!crisisM) { crearCrisisMundo(); if (crisisM && ultM) aplicarMotor(); return; } const C = crisisM, t = estado.t;
    if (C.peste) for (const f of C.piras) pasoFogata(f, t, dt);
    if (C.guerra) { for (const f of C.vigias) pasoFogata(f, t, dt); C.s += dt * 1.05 * (API.hopVel ?? 1);
      for (const p of C.hop) { const q = puntoHop(C.s - p.fila * 1.5), d = puntoHop(C.s - p.fila * 1.5 + 0.3), yaw = Math.atan2(d.x - q.x, d.z - q.z); p.x = q.x + Math.cos(yaw) * 0.55 * p.lado; p.z = q.z - Math.sin(yaw) * 0.55 * p.lado; p.yaw = yaw; p.anda = true; p.vel = 1; }
      if (C.foco && cam.foco === C.foco) { const m = puntoHop(C.s - 2.25); C.foco.x = m.x; C.foco.z = m.z; } }   /* PN11 (E22): la cámara mira al punto medio de la patrulla hasta que tocas algo */
  }
  /* para el examinador y las pruebas: cuántas piras, hoplitas y fuegos caen dentro de la pantalla, y si el santuario está cerrado en cuadro */
  function crisisVista() {
    const C = crisisM; if (!C) return null; camera.updateMatrixWorld(); const v = new THREE.Vector3();
    const dentro = (x, y, z) => { v.set(x, y, z).project(camera); return v.z < 1 && Math.abs(v.x) < 0.97 && Math.abs(v.y) < 0.97; };
    return { peste: C.peste, guerra: C.guerra, piras: C.piras.filter((f) => f.g.visible).length, pirasVis: C.piras.filter((f) => f.g.visible && (dentro(f.x, f.y + 1.5, f.z) || dentro(f.x + 3, f.y + 10, f.z - 1))).length,
      santuarioCerrado: C.cierre.visible, cierreVis: C.cierre.visible && dentro(C.cierre.position.x, C.cierre.position.y + 1, C.cierre.position.z), sacerdoteDentro: !!sacerdote && !sacerdote.oculta && Math.hypot(sacerdote.x - LUG.santuario.x, sacerdote.z - LUG.santuario.z - 1.5) < 5.5,
      hoplitas: C.hop.filter((p) => !p.oculta).length, hoplitasVis: C.hop.filter((p) => !p.oculta && dentro(p.x, Hp(p.x, p.z) + 0.9, p.z)).length,
      fuegos: C.vigias.filter((f) => f.g.visible).length, fuegosVis: C.vigias.filter((f) => f.g.visible && (dentro(f.x, f.y + 4, f.z) || dentro(f.x + 6, f.y + 25, f.z - 2))).length };
  }
  function crisisQuitar(tipo) { if (!ultM) return false; ultM.crisis = ultM.crisis.filter((c) => c.tipo !== tipo); aplicarMotor(); return true; }
  function crisisPoner(tipo) { if (!ultM) return false; if (!ultM.crisis.some((c) => c.tipo === tipo)) ultM.crisis.push({ tipo, nivel: 2, max: 2, aviso: false, desde: ultM.paso, atend: false }); aplicarMotor(); return true; }
  /* PN11 (CA20): Timón vuelve. La estación de su vuelta, a tu puerta: él (libre o rescatado) o, si se perdió, su hijo (modelo de joven) */
  let timonFig = null;
  function timonDeVuelta(r) {
    const p = gente.find((q) => q.voz === 'puerta'); if (!p) return; const tv = r.timon && r.timon.vuelve ? r.timon : null, hijo = !!tv && tv.estado === 'perdido';
    if (!timonFig) timonFig = { padre: p.obj, hijo: null }; if (hijo && !timonFig.hijo && glbs[FIG_HEREDERO]) { const o = glbs[FIG_HEREDERO].clone(true); o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; } }); o.rotation.order = 'YXZ'; o.visible = false; scene.add(o); timonFig.hijo = o; }
    const quiere = hijo && timonFig.hijo ? timonFig.hijo : timonFig.padre; if (p.obj !== quiere) { p.obj.visible = false; p.obj = quiere; }
    p.nombre = hijo ? 'Hijo de Timón' : 'Timón'; p.oculta = false; p.vuelta = tv;
  }
  function ponerGorro(on) {   // gorro de viaje (petaso de fieltro, ala ancha): malla sencilla sobre la cabeza de Solón
    if (!solon || !solon.obj) return; if (!gorro) { gorro = new THREE.Group(); const fi = new THREE.MeshLambertMaterial({ color: 0x8a6a3e });
      const ala = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.025, 20), fi), copa = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.13, 0.13, 14), fi); copa.position.y = 0.075; ala.castShadow = copa.castShadow = true; gorro.add(ala, copa); }
    if (!on) { gorro.removeFromParent(); return; } if (gorro.parent === solon.obj) return;
    const o = solon.obj, r0 = o.rotation.clone(); o.rotation.set(0, 0, 0); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o, true); o.rotation.copy(r0);
    const s = o.scale.y || 1; gorro.position.set((b.max.x + b.min.x) / 2 / s - o.position.x / s, (b.max.y - o.position.y) / s - 0.07, (b.max.z + b.min.z) / 2 / s - o.position.z / s + 0.02); o.add(gorro);
  }
  function salCam(foco, d, el, az, dt, v = 2.2) { asamCam(foco, d, el, az, dt, v); }
  function salEmpezar(Z) { Z.hombro = cam.hombro; cam.hombro = 0; R.classList.add('pa-on'); const c = $('asam'); c.hidden = false; c.classList.add('pa-sal'); c.querySelector('.pa-args').innerHTML = ''; c.querySelector('.pa-cuenta').textContent = ''; $('avisos').style.display = 'none'; cam.sal = Z; Z.tt = 0; Z.fi = 0; if (Z.fases[0].ini) Z.fases[0].ini(); }
  function iniciarRecita() {
    cerrarDialogo(); quitarFoco(); ponerMapa(false); estado.destino = null; estado.queHablar = null; estado.hablando = null; solon.anda = false;
    if (ultM) ultM.glosas = [...new Set([...(ultM.glosas || []), 'escena:salamina'])];
    const As = LUG.asamblea, T = { x: As.x, z: As.z - 3.5 }, grupo = new THREE.Group(); scene.add(grupo); const figs = [];
    let semi = 23; const rnd = () => { semi = (semi * 16807) % 2147483647; return semi / 2147483647; };
    const MD = ['esclavo', 'plebeya', 'cuestor', 'liberto', 'artesana', 'matrona', 'esclavo', 'dama', 'liberto', 'plebeya', 'censor'];
    for (const [n, r, a] of [[9, 4.7, 1.05], [9, 6.0, 0.95], [6, 7.3, 0.75]]) for (let j = 0; j < n; j++) {
      const th = -a + 2 * a * (j + 0.5) / n + (rnd() - 0.5) * 0.08, rr = r + (rnd() - 0.5) * 0.3, x = T.x + Math.sin(th) * rr, z = T.z + Math.cos(th) * rr, yaw = Math.atan2(T.x - x, T.z - z) + (rnd() - 0.5) * 0.3;
      const o = figuraQuieta(MD[figs.length % MD.length], x, z, yaw, 0.93 + rnd() * 0.08); grupo.add(o);
      figs.push({ o, x, z, x0: T.x + Math.sin(th) * (rr + 5 + rnd() * 3), z0: T.z + Math.cos(th) * (rr + 5 + rnd() * 3), yaw, fase: rnd() * 6, tarda: rnd() * 1.5 });   /* llegan desde fuera: la gente se arremolina */
    }
    const her = gente.find((p) => p.nombre === 'Heraldo'); if (her) her.oculta = true;
    for (const p of gente) if (p.nombre === 'Ciudadano') p.ocultaAsam = p.oculta = true;
    const guarda = { x: solon.x, z: solon.z, yaw: solon.yaw }; solon.x = T.x; solon.z = T.z + 0.2; solon.dy = 1.5; solon.yaw = 0; ponerGorro(true);   /* sobre la piedra del heraldo, de cara a la gente */
    const foco = { x: T.x + 0.4, z: T.z + 3.2 }, camR = (dt) => salCam(foco, API.salRecitaD, 0.52, 0.12, dt);   /* de frente a Solón, por encima del corro: todo el corro en cuadro */
    const verso = (i) => () => { asamTexto('Solón recita «Salamina»', '«' + SAL_VERSOS[i] + '»'); solon.gest = { tipo: 'brazos', t0: estado.t, dur: 1.8 }; estado.hablando = solon; };
    const Z = { tipo: 'recita', grupo, figs, T, guarda, her, total: 0, fases: [
      { n: 'ley', s: API.salLeyS, ini: () => asamTexto('Salamina · la ley prohíbe hablar de ella', SAL_GLOSA), cada: camR },
      { n: 'verso1', s: API.salVersoS, ini: verso(0), cada: camR }, { n: 'verso2', s: API.salVersoS, ini: verso(1), cada: camR }, { n: 'verso3', s: API.salVersoS, ini: verso(2), cada: camR }], fin: finRecita };
    salEmpezar(Z); cam.az = 0.12; cam.el = 0.52; cam.d = API.salRecitaD; cam.foco = foco; return Z;
  }
  function quitarSal() {
    const Z = cam.sal; if (!Z) return null; cam.sal = null; cam.hombro = Z.hombro; if (Z.grupo) scene.remove(Z.grupo); for (const o of Z.naves || []) scene.remove(o.obj); cam.foco = null;
    const c = $('asam'); c.hidden = true; c.classList.remove('pa-no', 'pa-si', 'pa-sal'); R.classList.remove('pa-on'); $('avisos').style.display = '';
    if (Z.her) Z.her.oculta = false; for (const p of gente) if (p.ocultaAsam) { p.ocultaAsam = false; p.oculta = false; }
    if (Z.guarda) { solon.dy = 0; solon.x = Z.guarda.x; solon.z = Z.guarda.z; solon.yaw = Z.guarda.yaw; cam.tx = solon.x; cam.tz = solon.z; }
    ponerGorro(false); if (estado.hablando === solon) estado.hablando = null; return Z;
  }
  function finRecita() { quitarSal(); API.recitasVistas = (API.recitasVistas || 0) + 1; hablarCon('puerto'); }   /* la gente pide naves: se decide en el puerto, con el capitán */
  function iniciarFlota(d, a) {
    const G = globalThis.POLITEIA_MOTOR, M = ultM; cerrarDialogo(); quitarFoco(); ponerMapa(false); estado.destino = null; estado.queHablar = null; estado.hablando = null; solon.anda = false;
    const pre = { r0: G.resumen(M), ini0: ini, est0: M.estacion, anio0: M.anio, n0: M.cronica.length }; hechas.add(claveHecha(d.id, a.id));
    if (API.salForzar && a.id === 'dil_salamina_zarpar') { const quiere = API.salForzar === 'velas' ? 'velas_megarenses' : 'hoguera'; for (let k = 1; k < 500; k++) { const C = JSON.parse(JSON.stringify(M)); C.rng = k * 7919; G.jugar(C, a.id); if ((C.mundo || {}).salamina === quiere) { M.rng = k * 7919; break; } } }   /* pruebas: forzar el resultado */
    G.jugar(M, a.id); const mu = G.resumen(M).mundo || M.mundo || {}, res = mu.salamina, sid = a.id.split('_').pop(), naves = [];
    crearSalMundo(); salSenales(null);
    const lejos = (dt) => salCam(salPunto(0.5), API.salLejosD, 0.16, SAL_AZ - 0.22, dt, 1.6);
    let fases;
    if (sid === 'zarpar') {
      const sale = [[barcos[0], -8.3, 44], [barcos[2], 15.5, 37.5], [null, 3.5, 50]];
      for (const [b, x, z] of sale) { if (b) b.obj.visible = false; const o = salBarco(false), gente2 = []; for (let k = 0; k < 3; k++) { const f = figuraQuieta(['plebeyo', 'esclavo', 'liberto'][k], 0, 0, 0, 0.95); scene.add(f); gente2.push(f); } naves.push({ obj: o, x0: x, z0: z, lado: (naves.length - 1) * 16, gente: gente2 }); }
      const mover = (n, u, vuelve, t) => { const p = salPunto(u, n.lado * Math.min(1, u * 6)), q0 = { x: n.x0, z: n.z0 }, w = clamp(u / 0.06, 0, 1), x = q0.x + (p.x - q0.x) * w, z = q0.z + (p.z - q0.z) * w;
        n.obj.position.set(x, -0.4 + 0.2 * Math.sin(t * 1.5 + n.lado), z); n.obj.rotation.y = Math.atan2(salDir.x, salDir.z) + (vuelve ? Math.PI : 0);
        n.gente.forEach((f, k) => { const ox = (k - 1) * 1.6; f.position.set(x + Math.cos(n.obj.rotation.y) * ox * 0.4 + Math.sin(n.obj.rotation.y) * ox, n.obj.position.y + API.salCubierta, z - Math.sin(n.obj.rotation.y) * ox * 0.4 + Math.cos(n.obj.rotation.y) * ox); f.rotation.y = n.obj.rotation.y; }); };
      const pierde = res !== 'hoguera';
      fases = [
        { n: 'zarpan', s: API.salZarpaS, ini: () => { asamTexto('Zarpan las naves del Falero', 'Quinientos voluntarios van a Salamina.'); },
          cada: (t, dt) => { const u = 0.2 * sstep(0, API.salZarpaS, t) + 0.01 * t; for (const n of naves) mover(n, u, false, t); const c = naves.reduce((s, n) => ({ x: s.x + n.obj.position.x / 3, z: s.z + n.obj.position.z / 3 }), { x: 0, z: 0 }); salCam(c, API.salZarpaD, 0.3, SAL_AZ + 0.3, dt); } },
        { n: 'vuelta', s: API.salVueltaS, ini: () => { salSenales(res, mu); if (pierde) { const n = naves.pop(); scene.remove(n.obj); for (const f of n.gente) scene.remove(f); }
            const c = $('asam'); c.classList.toggle('pa-si', !pierde); c.classList.toggle('pa-no', pierde);
            asamTexto(pierde ? 'Mégara resiste' : 'Salamina es de Atenas', pierde ? 'Velas megarenses en la bahía. Vuelven menos naves.' : 'Una hoguera de victoria arde en la isla. Las naves vuelven.'); },
          cada: (t, dt) => { const u = 0.62 - 0.3 * sstep(0, API.salVueltaS, t); for (const n of naves) mover(n, u, true, t); lejos(dt); } }];
    } else if (sid === 'arbitraje') {
      fases = [{ n: 'muelle', s: API.salVueltaS, ini: () => { for (const o of salM.emb) o.visible = true; asamTexto('Embajadores a Esparta', 'Esparta decidirá de quién es Salamina.'); }, cada: (t, dt) => salCam({ x: -2.8, z: 46.5 }, 9, 0.3, Math.PI - 0.5, dt) },
        { n: 'isla', s: API.salVueltaS, ini: () => { salSenales(res, mu); asamTexto('Salamina, de nadie', 'Bandera blanca en la isla hasta que Esparta hable.'); }, cada: (t, dt) => lejos(dt) }];
    } else {
      fases = [{ n: 'velas', s: API.salVueltaS, ini: () => { salSenales(res, mu); $('asam').classList.add('pa-no'); asamTexto('Paz con Mégara', 'Sus velas mandan en la bahía. El grano llega más caro.'); }, cada: (t, dt) => lejos(dt) }];
    }
    const Z = { tipo: 'flota', sid, res, d, a, pre, naves, fases, fin: finFlota }; salEmpezar(Z); return Z;
  }
  function finFlota() {
    const Z = quitarSal(); if (!Z) return; for (const n of Z.naves) for (const f of n.gente) scene.remove(f); API.flotasVistas = (API.flotasVistas || 0) + 1; aplicarMotor(); guiaDecide(Z.d.id);
    /* PN11: Solón vuelve al muelle del Falero, en tierra firme del espigón, de cara a Salamina; la cámara a su hombro (lo que queda en la isla, en cuadro) */
    solon.dy = 0; solon.x = SAL_MUELLE.x; solon.z = SAL_MUELLE.z; solon.yaw = Math.atan2(SAL_O.x - solon.x, SAL_O.z - solon.z); solon.anda = false; estado.destino = null; estado.hablando = null;
    cam.tx = solon.x; cam.tz = solon.z; cam.dy = 0; cam.hablaT = 0; alHombro(); cam.az = solon.yaw + Math.PI; cam.foco = { x: solon.x, z: solon.z };   /* fija hasta que andes (irA quita el foco): sin giros al hombro que saquen la isla del cuadro */
    dialogo = { p: Z.d.p, v: Z.d.v, id: Z.d.id, acts: Z.d.acts, t0: performance.now() }; trasDecidir(dialogo, Z.a, Z.pre);
  }
  function pasoSal(dt) {
    const Z = cam.sal; Z.tt += dt; if (API.salAlto != null && Z.tt > API.salAlto && !Z.salta) Z.tt = API.salAlto; Z.salta = false; const f = Z.fases[Z.fi];
    if (Z.figs) { Z.total += dt; for (const p of Z.figs) { const u = sstep(p.tarda, p.tarda + 2.5, Z.total), x = p.x0 + (p.x - p.x0) * u, z = p.z0 + (p.z - p.z0) * u; p.o.position.set(x, Hp(x, z) + (u < 1 ? Math.abs(Math.sin(Z.total * 6 + p.fase)) * 0.04 : 0), z); p.o.rotation.y = p.yaw; } }
    if (f.cada) f.cada(Z.tt, dt);
    if (Z.tt >= f.s) { Z.fi++; Z.tt = 0; const g = Z.fases[Z.fi]; if (!g) { Z.fin(); return; } if (g.ini) g.ini(); }
  }
  /* ---------------- PN12 (CA18 · E14): el año sin arconte (invierno de 590) ----------------
     En el ágora, el sillón del arconte vacío (piedra, sobre un escalón, en el lado norte mirando al ágora); tres corrillos de los bandos
     (Llanura, Costa y Montaña, 4 cada uno) que se callan y se vuelven hacia Solón cuando pasa; los puestos cerrados con una tela encima;
     y en el Falero un barco que espera. El Dilema 3 se decide en tu casa (lo dice el motor) y cada salida tiene su escena:
     irse (Solón embarca y el barco se aleja), tirano (guardia de porras a tu puerta, que se queda mientras dure) y diez arcontes
     (diez sillas en el ágora; los corrillos se deshacen). Solo se lee el motor: mundo.solonViaje, guardiaPorras, diezSillas.
     Historia: en 590 no hubo arconte por la discordia (Aristóteles, Const. Aten. 13.1 · histórico); Solón se fue diez años de viaje
     (Heródoto 1.29; Const. Aten. 11.1 · histórico). Los diez arcontes de todas las clases fueron h. 580 (Const. Aten. 13.2): en 590,
     licencia de juego. Guardia de porras (korynephoroi): la de Pisístrato, Heródoto 1.59 · aquí, licencia de juego. */
  const ANQ_TIR = 4.2;   /* PN12b: a cuánto de su puerta se planta Solón ante la guardia (más lejos: de pie caben los cuatro en cuadro) */
  const ANQ = { sillon: { x: LUG.agora.x + 1.5, z: LUG.agora.z - 4.6 }, centro: { x: LUG.agora.x + 0.5, z: LUG.agora.z + 0.5 },
    corros: [{ b: 'Llanura', x: LUG.agora.x - 3.6, z: LUG.agora.z - 0.8, m: ['censor', 'dama', 'cuestor', 'matrona'] }, { b: 'Costa', x: LUG.agora.x + 5.4, z: LUG.agora.z - 0.6, m: ['liberto', 'artesana', 'cuestor', 'plebeya'] },
      { b: 'Montaña', x: LUG.agora.x + 0.7, z: LUG.agora.z + 4.4, m: ['esclavo', 'plebeyo', 'esclavo', 'plebeya'] }], barco: { x: -8.3, z: 44, yaw: Math.PI + 0.03 } };
  const PIEDRA = new THREE.MeshLambertMaterial({ color: 0xeadcc0 }), PIEDRA_OSC = new THREE.MeshLambertMaterial({ color: 0xc4b08c }), TELA = new THREE.MeshLambertMaterial({ color: 0x8c7650 }), MADERA = new THREE.MeshLambertMaterial({ color: 0x7a5434 });
  let anqM = null;
  /* PN12c: mármol veteado hecho en un canvas (sin arte de fuera): fondo crema-gris con manchas suaves y vetas grises finas y sinuosas */
  let MARMOL = null;
  function marmol() {
    if (MARMOL) return MARMOL; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); let sem = 11; const r = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
    x.fillStyle = '#e6ddcb'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) { const g = x.createRadialGradient(r() * 256, r() * 256, 0, r() * 256, r() * 256, 30 + r() * 60); g.addColorStop(0, r() < 0.5 ? 'rgba(200,192,176,.35)' : 'rgba(245,240,228,.4)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }
    for (let i = 0; i < 9; i++) { let px = r() * 256, py = -10, a = 0.9 + r() * 0.8; x.beginPath(); x.moveTo(px, py); while (py < 266) { a += (r() - 0.5) * 0.5; px += Math.cos(a) * 9; py += Math.abs(Math.sin(a)) * 9 + 2; x.lineTo(px, py); }
      x.strokeStyle = i < 3 ? 'rgba(110,104,96,.55)' : 'rgba(140,132,120,.35)'; x.lineWidth = i < 3 ? 1.6 : 0.9; x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    MARMOL = { cla: new THREE.MeshLambertMaterial({ map: t }), osc: new THREE.MeshLambertMaterial({ map: t, color: 0xcdc4b2 }) }; return MARMOL;
  }
  function silla(piedra, k) {   // asiento con respaldo: el sillón (piedra, con brazos y escalón) o una silla de madera
    const g = new THREE.Group(), m = piedra ? PIEDRA : MADERA, caja = (w, h, d, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; g.add(b); return b; };
    if (piedra) { const MM = marmol();   /* PN12: sillón de mármol con patas torneadas, brazos con voluta y respaldo de remate curvo (como los thronoi de piedra del teatro y del ágora) */
      const pz = (geo, mat, x, y, z, rx = 0, rz = 0) => { const b = new THREE.Mesh(geo, mat); b.position.set(x, y, z); b.rotation.set(rx, 0, rz); b.castShadow = true; b.receiveShadow = true; g.add(b); return b; };
      pz(new THREE.BoxGeometry(2.5, 0.28, 2.3), MM.osc, 0, 0.14, 0); pz(new THREE.BoxGeometry(1.7, 0.08, 1.5), MM.osc, 0, 0.32, 0);
      const pata = new THREE.CylinderGeometry(0.075, 0.1, 0.5, 10), pie = new THREE.SphereGeometry(0.11, 10, 8);
      for (const [a, b] of [[-0.52, -0.38], [0.52, -0.38], [-0.52, 0.42], [0.52, 0.42]]) { pz(pata, MM.cla, a, 0.61, b); pz(pie, MM.cla, a, 0.4, b); }
      pz(new THREE.BoxGeometry(1.36, 0.16, 1.12), MM.cla, 0, 0.94, 0.02); pz(new THREE.BoxGeometry(1.3, 1.1, 0.18), MM.cla, 0, 1.55, -0.46);
      pz(new THREE.CylinderGeometry(0.65, 0.65, 0.18, 20, 1, false, -Math.PI / 2, Math.PI), MM.cla, 0, 2.1, -0.46, Math.PI / 2, 0);   // remate curvo del respaldo
      for (const sx of [-0.66, 0.66]) { pz(new THREE.BoxGeometry(0.14, 0.1, 1.0), MM.cla, sx, 1.36, 0.0); pz(new THREE.CylinderGeometry(0.06, 0.07, 0.4, 8), MM.cla, sx, 1.13, 0.42); pz(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 12), MM.cla, sx, 1.38, 0.5, 0, Math.PI / 2); }   // brazo, columnita y voluta
    }
    else { caja(0.6, 0.08, 0.55, 0, 0.48, 0); caja(0.6, 0.6, 0.07, 0, 0.8, -0.25); for (const [a, b] of [[-0.26, -0.24], [0.26, -0.24], [-0.26, 0.24], [0.26, 0.24]]) caja(0.06, 0.46, 0.06, a, 0.23, b); }
    g.scale.setScalar(k); return g;
  }
  function crearAnq() {
    if (anqM || !solon || !glbs.plebeyo || !barcos[0]) return anqM; const g = new THREE.Group(), A = ANQ; scene.add(g);
    const sillon = silla(true, 1.15); sillon.position.set(A.sillon.x, Hp(A.sillon.x, A.sillon.z), A.sillon.z); sillon.rotation.y = Math.atan2(A.centro.x - A.sillon.x, A.centro.z - A.sillon.z); g.add(sillon);
    const corros = A.corros.map((c, ci) => ({ ...c, figs: c.m.map((k, i) => { const th = i / c.m.length * 6.2832 + ci, x = c.x + Math.sin(th) * 0.85, z = c.z + Math.cos(th) * 0.85, yaw = Math.atan2(c.x - x, c.z - z), o = figuraQuieta(k, x, z, yaw, 0.95); g.add(o); return { o, x, z, x0: x, z0: z, yaw0: yaw, yaw, fase: i * 1.7 + ci }; }), calla: 0 }));
    const sillas = []; for (let i = 0; i < 10; i++) { const th = Math.PI - 1.25 + 2.5 * i / 9, x = A.centro.x + Math.sin(th) * 4.4, z = A.centro.z + Math.cos(th) * 4.4, s = silla(false, 1.25); s.position.set(x, Hp(x, z), z); s.rotation.y = Math.atan2(A.centro.x - x, A.centro.z - z); s.visible = false; g.add(s); sillas.push(s); }
    const telas = []; for (const [dx, dz] of PUESTOS) { const x = LUG.agora.x + dx, z = LUG.agora.z + dz, yaw = Math.atan2(-dx, -dz) + Math.PI / 2, t = new THREE.Group(); t.position.set(x, Hag, z); t.rotation.y = yaw; g.add(t);
      const pano = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.9, 1.7), TELA); pano.position.y = 0.75; pano.castShadow = true; t.add(pano);
      for (const r of [0.5, -0.5]) { const tb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.2, 0.06), MADERA); tb.position.set(0, 0.95, 0.9); tb.rotation.z = r; t.add(tb); } telas.push(t); }   /* tela encima y dos tablas en aspa: el puesto, cerrado */
    /* el barco que espera: hecho por código (casco, cubierta, mástil y vela blanca) para que Solón pise su cubierta */
    const barco = new THREE.Group(), casco = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshLambertMaterial({ color: 0x5e3d22 })); casco.scale.set(1.6, 0.95, 5.6); casco.castShadow = true; barco.add(casco);
    const cubierta = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 8.4), MADERA); cubierta.position.y = 0.55; barco.add(cubierta);
    const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 7, 6), MADERA), vela = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.6), new THREE.MeshLambertMaterial({ color: 0xeee4cc, side: THREE.DoubleSide }));
    mastil.position.set(0, 4, 0.8); vela.position.set(0, 5, 0.85); vela.rotation.y = 0.55; mastil.castShadow = vela.castShadow = true; barco.add(mastil, vela); scene.add(barco);
    barco.position.set(A.barco.x, -0.4, A.barco.z); barco.rotation.y = A.barco.yaw; barco.visible = false; barco.userData.off = { x: 0, z: 0 };
    const marinero = figuraQuieta('liberto', -4.9, 44.5, -Math.PI / 2, 0.95); scene.add(marinero); marinero.visible = false;   /* el patrón, en el muelle, junto al barco */
    const guardia = []; const ux = Math.sin(UMBRAL.yaw), uz = Math.cos(UMBRAL.yaw); for (let i = 0; i < 4; i++) { const l = (i - 1.5) * 0.95, x = UMBRAL.x + ux * 1.4 + uz * l, z = UMBRAL.z + uz * 1.4 - ux * l, o = figuraQuieta(i % 2 ? 'esclavo' : 'plebeyo', x, z, UMBRAL.yaw, 1.0);
      const al = o.userData.alto || 1.8, porra = new THREE.Mesh(new THREE.CylinderGeometry(al * 0.035, al * 0.015, al * 0.5, 6), PORRA); porra.position.set(al * 0.2, al * 0.62, al * 0.06); porra.rotation.z = -0.25; porra.castShadow = true; o.add(porra);
      o.visible = false; g.add(o); guardia.push({ o, x, z }); }
    anqM = { g, sillon, corros, sillas, telas, barco, marinero, guardia, activo: false, mu: {}, rot: false }; return anqM;
  }
  function anqMundoDe(r) {   // desde aplicarMotor: qué se ve según la estación (paso 2 = invierno de 590) y lo que quedó del dilema
    if (!crearAnq()) return; const Q = anqM, M = ultM, mu = r.mundo || {}, dil = (M && M.dilemas || {}).anarquia, ano = !!M && M.paso === 2 && !M.fin;
    Q.activo = ano; Q.mu = mu; const diez = !!mu.diezSillas;
    Q.sillon.visible = ano && !diez; for (const c of Q.corros) for (const f of c.figs) f.o.visible = ano && !diez;
    for (const s of Q.sillas) s.visible = diez; for (const t of Q.telas) t.visible = ano && !diez;
    if (ano && !diez) { for (const g of generoGrupos) g.visible = false; vecinosNP.forEach((p) => { p.oculta = true; }); }   // y los vecinos de paseo no están: en el ágora solo los corrillos   // los mercaderes cierran: sin género a la vista
    Q.barco.visible = Q.marinero.visible = ano && !dil; for (const q of Q.guardia) q.o.visible = !!mu.guardiaPorras;
  }
  function centroBarco() { const b = anqM.barco, of = b.userData.off, r = b.rotation.y; return { x: b.position.x + of.x * Math.cos(r) + of.z * Math.sin(r), z: b.position.z - of.x * Math.sin(r) + of.z * Math.cos(r) }; }
  function pasoAnq(dt) {
    if (!anqM) { if (crearAnq() && ultM) aplicarMotor(); return; } const Q = anqM, t = estado.t;
    if (!Q.activo) return;
    for (const c of Q.corros) { if (!c.figs[0].o.visible || cam.anq) continue; const d = Math.hypot(solon.x - c.x, solon.z - c.z); c.calla += ((d < 7 ? 1 : 0) - c.calla) * Math.min(1, dt * 3);   /* Solón cerca: se callan y se vuelven hacia él */
      for (const f of c.figs) { const quiere = c.calla > 0.5 ? Math.atan2(solon.x - f.x, solon.z - f.z) : f.yaw0; f.yaw += difAng(quiere, f.yaw) * Math.min(1, dt * 4); f.o.rotation.y = f.yaw; f.o.rotation.x = (1 - c.calla) * 0.05 * Math.sin(t * 3.1 + f.fase); } }   /* hablando: cabecean un poco */
    Q.barco.position.y = -0.4 + 0.15 * Math.sin(t * 1.3); Q.barco.rotation.z = 0.02 * Math.sin(t * 1.1);
    if (!Q.rot && Math.hypot(solon.x - ANQ.centro.x, solon.z - ANQ.centro.z) < 12 && !cam.anq && !dialogo) { Q.rot = true; rotuloPaseo('Nadie ocupa el sillón del arconte'); clearTimeout(tDil); tDil = setTimeout(() => { if (!cam.paseo) rotuloPaseo(''); }, 6000); }
  }
  /* la escena de cada salida (con la franja de abajo y la cámara del dilema de Salamina) */
  function iniciarAnq(d, a) {
    const G = globalThis.POLITEIA_MOTOR, M = ultM; clearTimeout(tViaje); cerrarDialogo(); quitarFoco(); ponerMapa(false); estado.destino = null; estado.queHablar = null; estado.hablando = null; solon.anda = false;
    const pre = { r0: G.resumen(M), ini0: ini, est0: M.estacion, anio0: M.anio, n0: M.cronica.length }; hechas.add(claveHecha(d.id, a.id)); crearAnq();
    G.jugar(M, a.id); const sid = a.id.split('_').pop(), Q = anqM; let fases, viajero = null;
    if (sid === 'viaje') {
      const nave = { x: ANQ.barco.x, z: ANQ.barco.z }; viajero = figuraQuieta('plebeyo', 0, 0, 0, 0.95); viajero.visible = false; scene.add(viajero);
      const P0 = { x: -3.2, z: 41 }, P1 = { x: -4.6, z: 44.2 };   /* Solón anda por el espigón hasta el barco y sube */
      fases = [{ n: 'embarca', s: API.anqFaseS, ini: () => { solon.x = P0.x; solon.z = P0.z; solon.dy = 0; ponerGorro(true); Q.marinero.visible = true; asamTexto('Solón se va de viaje', 'Diez años: Egipto, Chipre. Tus leyes se quedan.'); },
          cada: (t, dt) => { const u = sstep(0, API.anqFaseS * 0.8, t); solon.x = P0.x + (P1.x - P0.x) * u; solon.z = P0.z + (P1.z - P0.z) * u; solon.anda = u < 1; solon.yaw = Math.atan2(P1.x - P0.x, P1.z - P0.z); salCam({ x: -5.5, z: 43.5 }, 15, 0.3, 0.9, dt); } },
        { n: 'zarpa', s: API.anqFaseS, ini: () => { solon.oculta = true; solon.anda = false; viajero.visible = true; cam.az = SAL_AZ + API.anqIrseAz; cam.d = API.anqIrseD; cam.el = 0.38;   /* corte de plano: sin girar media vuelta */ asamTexto('El barco se aleja del Falero', 'Sin Solón, los bandos se enconan.'); },
          cada: (t, dt) => { const u = sstep(0, API.anqFaseS, t) * 0.9 + t * 0.015, x = nave.x + salDir.x * u * 30, z = nave.z + salDir.z * u * 30; Q.barco.position.set(x, -0.4 + 0.15 * Math.sin(t * 1.3), z); Q.barco.rotation.y = Math.atan2(salDir.x, salDir.z) * Math.min(1, u * 4) + ANQ.barco.yaw * (1 - Math.min(1, u * 4));
            const c = centroBarco(); viajero.position.set(c.x, Q.barco.position.y + 0.62, c.z); viajero.rotation.y = Q.barco.rotation.y + Math.PI; salCam({ x, z }, API.anqIrseD, 0.38, SAL_AZ + API.anqIrseAz, dt); } }];   /* desde el mar, por delante y a un lado: el barco con Solón y, detrás, el Falero que se queda */
    } else if (sid === 'tirano') {
      for (const q of Q.guardia) { q.o.visible = true; }
      const foco = { x: UMBRAL.x + Math.sin(UMBRAL.yaw) * 1.6, z: UMBRAL.z + Math.cos(UMBRAL.yaw) * 1.6 };
      fases = [{ n: 'guardia', s: API.anqFaseS * 1.4, ini: () => { solon.x = UMBRAL.x + Math.sin(UMBRAL.yaw) * ANQ_TIR; solon.z = UMBRAL.z + Math.cos(UMBRAL.yaw) * ANQ_TIR; solon.yaw = UMBRAL.yaw + Math.PI; solon.dy = 0; $('asam').classList.add('pa-no'); asamTexto('Te quedas como tirano', 'Hombres con porra guardan tu puerta. La Montaña aplaude.'); },
        cada: (t, dt) => { const u = sstep(0, API.anqFaseS * 0.9, t); for (const [i, q] of Q.guardia.entries()) { const de = 6 + i * 1.5, x = q.x + Math.sin(UMBRAL.yaw) * de * (1 - u), z = q.z + Math.cos(UMBRAL.yaw) * de * (1 - u); q.o.position.set(x, Hp(x, z) + (u < 1 ? Math.abs(Math.sin(t * 6 + i)) * 0.05 : 0), z); q.o.rotation.y = u < 1 ? UMBRAL.yaw + Math.PI : UMBRAL.yaw; }
          salCam(foco, API.anqTiranoD, 0.32, API.anqTiranoAz, dt); } }];
    } else {
      fases = [{ n: 'sillas', s: API.anqFaseS * 1.4, ini: () => { for (const s of Q.sillas) { s.visible = true; s.scale.setScalar(0.001); } $('asam').classList.add('pa-si'); asamTexto('Diez arcontes', 'Nobles, campesinos y artesanos se reparten el cargo.'); },
        cada: (t, dt) => { Q.sillas.forEach((s, i) => { s.scale.setScalar(1.25 * Math.max(0.001, sstep(i * 0.35, i * 0.35 + 0.6, t))); });
          for (const c of Q.corros) { const u = sstep(1, API.anqFaseS * 1.2, t); c.figs.forEach((f, i) => { const a = Math.atan2(f.x0 - c.x, f.z0 - c.z), x = f.x0 + Math.sin(a) * u * 9, z = f.z0 + Math.cos(a) * u * 9; f.o.position.set(x, Hp(x, z) + (u > 0 && u < 1 ? Math.abs(Math.sin(t * 6 + i)) * 0.04 : 0), z); f.o.rotation.y = a; f.o.rotation.x = 0; if (u >= 1) f.o.visible = false; }); }   /* los corrillos se deshacen: cada uno a lo suyo */
          Q.sillon.visible = t < 1; salCam(ANQ.centro, API.anqDiezD, 0.5, API.anqDiezAz, dt); } }];
    }
    const Z = { tipo: 'anarquia', sid, d, a, pre, fases, fin: finAnq, viajero }; salEmpezar(Z); cam.anq = Z; return Z;
  }
  function anqReponer(Z) {   // todo a su sitio tras la escena (o si una escena directa la corta)
    const Q = anqM; cam.anq = null; solon.oculta = false; solon.dy = 0; solon.anda = false; estado.destino = null; estado.hablando = null; if (!Q) return;
    for (const c of Q.corros) for (const f of c.figs) { f.o.position.set(f.x0, Hp(f.x0, f.z0), f.z0); f.yaw = f.yaw0; f.o.rotation.set(0, f.yaw0, 0); }
    for (const s of Q.sillas) s.scale.setScalar(1.25); for (const q of Q.guardia) { q.o.position.set(q.x, Hp(q.x, q.z), q.z); q.o.rotation.y = UMBRAL.yaw; }
    Q.barco.position.set(ANQ.barco.x, -0.4, ANQ.barco.z); Q.barco.rotation.set(0, ANQ.barco.yaw, 0); if (Z && Z.viajero) scene.remove(Z.viajero);
  }
  function finAnq() {
    const Z = cam.sal; quitarSal(); anqReponer(Z);
    API.anqVistas = (API.anqVistas || 0) + 1; API.anqUltima = Z.sid; aplicarMotor(); guiaDecide(Z.d.id);
    /* dónde queda Solón y la cámara: en tierra firme y al hombro (alHombro evita tejados); en el viaje, en el espigón mirando al mar por donde se fue el barco */
    const P = Z.sid === 'viaje' ? { x: SAL_MUELLE.x, z: SAL_MUELLE.z - 4, yaw: Math.atan2(salDir.x, salDir.z) } : Z.sid === 'tirano' ? { x: UMBRAL.x + Math.sin(UMBRAL.yaw) * ANQ_TIR, z: UMBRAL.z + Math.cos(UMBRAL.yaw) * ANQ_TIR, yaw: UMBRAL.yaw + Math.PI } : { x: ANQ.centro.x + 1, z: ANQ.centro.z + 8.5, yaw: Math.PI };
    solon.x = P.x; solon.z = P.z; solon.yaw = P.yaw; ponerGorro(Z.sid === 'viaje'); cam.tx = solon.x; cam.tz = solon.z; cam.dy = 0; cam.hablaT = 0; alHombro(); cam.foco = { x: solon.x, z: solon.z };
    if (Z.sid === 'tirano') { cam.foco = { x: UMBRAL.x + Math.sin(UMBRAL.yaw) * 2.6, z: UMBRAL.z + Math.cos(UMBRAL.yaw) * 2.6 }; cam.d = 8.6; cam.el = 0.26; cam.az += 0.3; }   /* PN12b: mira entre Solón y la guardia: de pie caben los cuatro */
    dialogo = { p: Z.d.p, v: Z.d.v, id: Z.d.id, acts: Z.d.acts, t0: performance.now() }; trasDecidir(dialogo, Z.a, Z.pre);
    /* PN12: Solón se ha ido de viaje: no vuelve a salir en el espigón. La cámara mira al mar por donde se fue y, al poco, se cierra la estación (y viene el salto) */
    if (Z.sid === 'viaje' && ultM && !ultM.fin && ultM.paso === 2) { solon.oculta = true; cam.foco = { x: SAL_MUELLE.x + salDir.x * 6, z: SAL_MUELLE.z + salDir.z * 6 }; cam.d = 12; cam.el = 0.5; cam.hombro = 0; clearTimeout(tViaje);
      tViaje = setTimeout(() => { solon.oculta = false; if (cam.sal || cam.salto || cam.relevo || !ultM || ultM.fin || ultM.paso !== 2) return; cerrarDialogo(); solon.x = UMBRAL.x; solon.z = UMBRAL.z;
        if (hablarCon('casa') && dialogo) { const i = dialogo.acts.findIndex((a) => a.id === 'cerrar'); if (i >= 0) responder(i); } API.viajeCerro = (API.viajeCerro || 0) + 1; }, API.anqCierreMs); }
  }
  let tViaje = 0;
  /* para el examinador y las pruebas: qué cae en cuadro (sin nada delante) */
  /* PN12d: rayos de la cámara a una rejilla de 12×8 puntos de la pantalla; lo sólido a menos de (distancia al foco − 4 m) está delante del ágora */
  let planoT = 0; const planoOcu = [], M0 = new THREE.Matrix4().makeScale(0, 0, 0), vF = new THREE.Vector3(), vN = new THREE.Vector2();
  function rayosDelante(fn) { if (!cam.foco) return 0; camera.updateMatrixWorld(); const dF = camera.position.distanceTo(vF.set(cam.foco.x, Hp(cam.foco.x, cam.foco.z), cam.foco.z)); let n = 0;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) { rc.setFromCamera(vN.set(-1 + (i + 0.5) / 6, -1 + (j + 0.5) / 4), camera); rc.near = 0; rc.far = Math.max(0.1, dF - 4); const h = rc.intersectObjects(solidos, true).filter((x) => x.object.visible); if (h.length) { n++; if (fn) fn(h); } }
    return n / 96; }
  function limpiarPlano() { rayosDelante((hs) => { for (const h of hs) { const o = h.object;
    if (o.isInstancedMesh && h.instanceId != null) { const m = new THREE.Matrix4(); o.getMatrixAt(h.instanceId, m); planoOcu.push({ o, id: h.instanceId, m }); o.setMatrixAt(h.instanceId, M0); o.instanceMatrix.needsUpdate = true; }
    else if (o.isMesh) { planoOcu.push({ o }); o.visible = false; } } }); }
  function devolverPlano() { cam.planoLimpio = false; for (const q of planoOcu.splice(0)) { if (q.m) { q.o.setMatrixAt(q.id, q.m); q.o.instanceMatrix.needsUpdate = true; } else q.o.visible = true; } }
  function anqVista() {
    const Q = anqM; if (!Q) return null; camera.updateMatrixWorld(); const v = new THREE.Vector3(), fr = cam.sal ? $('asam').querySelector('.pa-abajo').getBoundingClientRect().top : innerHeight, lin = $('linea').getBoundingClientRect().bottom;
    const dentro = (x, y, z) => { v.set(x, y, z).project(camera); const sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight; if (!(v.z < 1 && sx > 4 && sx < innerWidth - 4 && sy > lin && sy < fr)) return false;
      vD.set(x, y, z).sub(camera.position); const dl = vD.length(); rc.set(vO.copy(camera.position), vD.normalize()); rc.near = 0; rc.far = Math.max(0.1, dl - 1.2); return !rc.intersectObjects(solidos, true).length; };
    const S = ANQ.sillon, wp = new THREE.Vector3();
    return { activo: Q.activo, fase: cam.sal && cam.anq ? cam.sal.fases[cam.sal.fi].n : null, sid: cam.anq ? cam.anq.sid : API.anqUltima || null, vistas: API.anqVistas || 0, titulo: $('asam').querySelector('.pa-franja b').textContent,
      sillonVeta: !!(MARMOL && Q.sillon.children.some((m) => m.material === MARMOL.cla)), sillon: Q.sillon.visible, sillonVis: Q.sillon.visible && dentro(S.x, Hp(S.x, S.z) + 1.2, S.z),
      corrillos: Q.corros.filter((c) => c.figs.some((f) => f.o.visible)).length, corrillosVis: Q.corros.filter((c) => c.figs.filter((f) => f.o.visible && dentro(f.o.position.x, f.o.position.y + 1.2, f.o.position.z)).length >= 2).length,
      callan: Q.corros.filter((c) => c.calla > 0.5).length, telas: Q.telas.filter((t) => t.visible).length, telasVis: Q.telas.filter((t) => t.visible && dentro(t.position.x, t.position.y + 1, t.position.z)).length,
      pared: +rayosDelante().toFixed(2), ocultas: planoOcu.length, barco: Q.barco.visible, barcoVis: Q.barco.visible && dentro(Q.barco.position.x, 2, Q.barco.position.z), barcoDist: +Math.hypot(Q.barco.position.x - ANQ.barco.x, Q.barco.position.z - ANQ.barco.z).toFixed(1),
      guardia: Q.guardia.filter((q) => q.o.visible).length, guardiaVis: Q.guardia.filter((q) => q.o.visible && dentro(q.o.getWorldPosition(wp).x, wp.y + 1.1, wp.z)).length,
      sillas: Q.sillas.filter((s) => s.visible).length, sillasVis: Q.sillas.filter((s) => s.visible && s.scale.x > 1 && dentro(s.position.x, s.position.y + 0.7, s.position.z)).length, solonOculto: !!solon.oculta, barcoCaja: (() => { const b = new THREE.Box3().setFromObject(Q.barco); return [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z].map((n) => +n.toFixed(1)).concat([+Q.barco.position.x.toFixed(1), +Q.barco.position.z.toFixed(1), Q.barco.children.length]); })(), cerca: (() => { let n = 0; const ray = new THREE.Raycaster(); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { ray.setFromCamera(new THREE.Vector2(-0.8 + i * 0.4, -0.8 + j * 0.4), camera); ray.far = 9; if (ray.intersectObjects(solidos, true).length) n++; } return n; })() };   /* cerca: de 25 rayos de la pantalla, cuántos dan en una pared o tejado a menos de 9 m */
  }

  /* ---------------- PN12 (CA47 · E16): la guardia de Pisístrato (verano de 561, Dilema 6) ----------------
     En la Asamblea, junto a la piedra del heraldo: Pisístrato, herido (paños blancos en la cabeza y el brazo), pide guardia ante un corro;
     Solón, viejo (73), habla en contra en el diálogo. Tres salidas, tres escenas: dar (50 hombres con porra suben a la acrópolis; se ven 10),
     negar (Solón deja escudo y lanza a la puerta de su casa y la Montaña se arma en corrillo) y vigilada (las porras y tus hoplitas enfrente).
     Lo que queda se lee del motor: mundo.porrasAcropolis, corrilloArmado, solonArmas, hoplitasEnfrente; y suceso.escena 'porras' (546).
     Historia: Pisístrato se hirió a sí mismo y pidió guardia; la Asamblea le dio cincuenta hombres con porra (korynephoroi) y con ellos tomó
     la acrópolis (Heródoto 1.59; Const. Aten. 14.1 · histórico). Solón se opuso y puso sus armas a la puerta: «he defendido la patria cuanto
     pude» (Plutarco, Solón 30; Const. Aten. 14.2; Diógenes Laercio 1.49 · histórico; la frase, paráfrasis). La guardia vigilada, licencia de juego. */
  const GUA_SOLON = 'Solón, en contra: «Esas heridas se las hizo él. Yo he defendido la patria cuanto pude.»';
  const GUA = { T: { x: LUG.asamblea.x, z: LUG.asamblea.z - 3.5 }, acro: { x: LUG.santuario.x, z: LUG.santuario.z + 10 }, mont: { x: 30, z: -16 } };
  const VENDA = new THREE.MeshLambertMaterial({ color: 0xf3efe4 }), BRONCE = new THREE.MeshLambertMaterial({ color: 0xb08a3a }), ASTA = new THREE.MeshLambertMaterial({ color: 0x6b4a2a }), HIERRO = new THREE.MeshLambertMaterial({ color: 0x6a6a6a });
  let guaM = null;
  function lanzaYEscudo(alto) {   // la lanza (2,4 m, punta de hierro) y el escudo redondo de bronce (aspis), en un grupo
    const g = new THREE.Group(), l = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, alto * 1.35, 6), ASTA); l.position.y = alto * 0.675; g.add(l);
    const pu = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.26, 6), HIERRO); pu.position.y = alto * 1.35 + 0.12; g.add(pu); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g; }
  /* PN12b: el escudo redondo (aspis) con borde de bronce oscuro, un anillo y el umbo en medio, por las dos caras: se lee como escudo y no como disco */
  const BRONCE_OSC = new THREE.MeshLambertMaterial({ color: 0x6b4c1c });
  function aspis(r) { const g = new THREE.Group(), d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.08, 20), BRONCE), b = new THREE.Mesh(new THREE.TorusGeometry(r * 0.95, r * 0.08, 6, 24), BRONCE_OSC);
    d.rotation.x = Math.PI / 2; g.add(d, b);
    for (const sg of [1, -1]) { const an = new THREE.Mesh(new THREE.TorusGeometry(r * 0.58, r * 0.035, 5, 20), BRONCE_OSC), um = new THREE.Mesh(new THREE.SphereGeometry(r * 0.2, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), BRONCE_OSC);
      an.position.z = sg * 0.045; um.rotation.x = sg * Math.PI / 2; um.scale.y = 0.6; um.position.z = sg * 0.04; g.add(an, um); } g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g; }
  function azSinEstorbo(f, d, el, az0) {   // PN12: el acimut más cercano a az0 cuya línea cámara→foco no cruza puestos, casas ni carga (obst)
    const dd = innerWidth > innerHeight ? d * 1.25 : d; let mejor = az0, mp = 1e9;
    for (let k = 0; k < 41; k++) { const az = az0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.12, cx = f.x + Math.sin(az) * Math.cos(el) * dd, cz = f.z + Math.cos(az) * Math.cos(el) * dd; let n = 0;
      for (let i = 0; i <= 12; i++) { const u = i / 12 * (1 - 1.6 / dd), x = cx + (f.x - cx) * u, z = cz + (f.z - cz) * u; for (const o of obst) if (o.r < 6 && Math.hypot(o.x - x, o.z - z) < o.r + 0.6) n++; }
      /* PN12b: el toldo de un puesto vuela por encima de su círculo: rayos de verdad a la cara, al pie y a los lados del foco */
      { const hf = Hp(f.x, f.z), cy = hf + 1.2 + Math.sin(el) * dd, lx = Math.cos(az), lz = -Math.sin(az);
        for (const [l, h] of [[0, 0.5], [0, 1.6], [-2.2, 1.0], [2.2, 1.0], [-1.2, 2.6], [1.2, 2.6]]) { const tx = f.x + lx * l, tz = f.z + lz * l, ty = hf + h, dl = Math.hypot(tx - cx, ty - cy, tz - cz);
          rc.set(vO.set(cx, cy, cz), vD.set((tx - cx) / dl, (ty - cy) / dl, (tz - cz) / dl)); rc.near = 0; rc.far = dl; if (rc.intersectObjects(toldoMallas, false).length) n += 3; } }
      if (n < mp) { mp = n; mejor = az; if (!n) break; } }
    return mejor; }
  function libreCerca(x0, z0) { for (let r = 0; r < 30; r += 1.5) for (let a = 0; a < 6.28; a += 0.5) { const x = x0 + Math.sin(a) * r, z = z0 + Math.cos(a) * r; if (pend(x, z) < 0.35 && libre(x, z, 1.5, 3.2)) return { x, z }; } return { x: x0, z: z0 }; }
  function vendaMat() {   // PN12d: textura de lino hecha en código: tramas, manchas de polvo y una mancha rojo oscuro pequeña
    const c = document.createElement('canvas'); c.width = 128; c.height = 16; const x = c.getContext('2d'); x.fillStyle = '#d9cfb4'; x.fillRect(0, 0, 128, 16);
    for (let i = 0; i < 160; i++) { x.fillStyle = Math.random() < 0.5 ? 'rgba(120,100,70,.18)' : 'rgba(255,250,235,.16)'; x.fillRect(Math.random() * 128, Math.random() * 16, 1 + Math.random() * 5, 1); }
    x.fillStyle = 'rgba(110,22,16,.85)'; x.beginPath(); x.ellipse(20, 8, 6, 4, 0, 0, 6.3); x.fill(); x.fillStyle = 'rgba(80,14,10,.6)'; x.beginPath(); x.ellipse(23, 9, 3, 2.4, 0, 0, 6.3); x.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }); }
  function crearGua() {
    if (guaM || !solon || !glbs.plebeyo || !glbs.cuestor || !UN.getUnit('hoplitas')) return guaM; const g = new THREE.Group(); scene.add(g); const T = GUA.T;
    /* Pisístrato ante el corro: figura de noble con un paño blanco en la cabeza y otro en el brazo */
    const px = T.x + 1.4, pz = T.z + 1.8, pis = figuraQuieta('cuestor', px, pz, 0, 1.0), al = pis.userData.alto || 1.8; g.add(pis);
    /* PN12d: el modelo es rígido (sin esqueleto): las vendas van pegadas a la figura, que no se mueve. Lino sucio y mate con una mancha de sangre seca */
    const VL = vendaMat(), venda = new THREE.Mesh(new THREE.CylinderGeometry(al * 0.056, al * 0.059, al * 0.028, 22, 1, true), VL); venda.rotation.x = -0.22; venda.position.set(0, al * 0.93, al * 0.004); pis.add(venda);
    const corro = []; for (let i = 0; i < 9; i++) { const th = -1.15 + 2.3 * i / 8, x = px + Math.sin(th) * 4.4, z = pz + Math.cos(th) * 4.4, o = figuraQuieta(['plebeyo', 'esclavo', 'cuestor', 'liberto', 'plebeya', 'censor', 'esclavo', 'artesana', 'liberto'][i], x, z, Math.atan2(px - x, pz - z), 0.95); g.add(o); corro.push(o); }
    /* los porteadores de porra: 10 a la vista (son 50) en dos filas ante el santuario, de cara a la ciudad */
    const A = GUA.acro, porras = []; for (let i = 0; i < 10; i++) { const x = A.x - 4.4 + (i % 5) * 2.2, z = A.z + (i < 5 ? 0 : 1.8), o = figuraQuieta(i % 2 ? 'esclavo' : 'plebeyo', x, z, 0, 1.0); conPorra(o); o.visible = false; g.add(o); porras.push({ o, x, z }); }
    /* tus hoplitas enfrente (vigilada), de cara a las porras */
    const hop = []; for (let i = 0; i < 8; i++) { const x = A.x - 3.9 + (i % 4) * 2.6, z = A.z + 7 + (i < 4 ? 0 : 1.6), p = persona('hoplitas', '#8a2a1c', x, z, 0.45, 'Hoplita'); if (!p) break; p.estatico = true; p.oculta = true; p.yaw = Math.PI; hop.push(p); }
    /* el corrillo armado de la Montaña: seis hombres con lanza y porra, en un claro de la ladera este */
    const M0 = libreCerca(GUA.mont.x, GUA.mont.z), corri = []; for (let i = 0; i < 6; i++) { const th = i / 6 * 6.283, x = M0.x + Math.sin(th) * 1.3, z = M0.z + Math.cos(th) * 1.3, o = figuraQuieta(i % 2 ? 'plebeyo' : 'esclavo', x, z, Math.atan2(M0.x - x, M0.z - z), 0.98);
      if (i % 2) conPorra(o); else { const l = lanzaYEscudo(o.userData.alto || 1.8); l.position.set(-(o.userData.alto || 1.8) * 0.17, 0, 0.12); o.add(l); } o.visible = false; g.add(o); corri.push(o); }
    /* las armas de Solón a su puerta: el escudo apoyado en la pared y la lanza inclinada al lado */
    const fx = Math.sin(UMBRAL.yaw), fz = Math.cos(UMBRAL.yaw), lx = fz, lz = -fx, armas = new THREE.Group(); g.add(armas);
    const ax = UMBRAL.x - fx * 0.35 + lx * 1.25, az = UMBRAL.z - fz * 0.35 + lz * 1.25; armas.position.set(ax, Hp(ax, az), az); armas.rotation.y = UMBRAL.yaw;
    const esc = aspis(0.48); esc.position.set(0, 0.5, -0.05); esc.rotation.x = -0.22; armas.add(esc); const lan = lanzaYEscudo(1.8); lan.position.set(0.55, 0, -0.1); lan.rotation.set(-0.14, 0, -0.08); armas.add(lan); armas.visible = false;
    guaM = { g, pis, corro, porras, hop, corri, armas, M0, activo: false, mu: {} }; return guaM;
  }
  function guaMundoDe(r) {   // desde aplicarMotor
    if (!crearGua()) return; const Q = guaM, M = ultM, mu = r.mundo || {}, esc = r.suceso && r.suceso.escena;
    Q.activo = !!M && M.anio === -561 && esc === 'guardia' && !(M.dilemas || {}).guardia && !M.fin; Q.mu = mu;
    Q.pis.visible = Q.activo; for (const o of Q.corro) o.visible = Q.activo;
    const porras = !!mu.porrasAcropolis || esc === 'porras'; for (const q of Q.porras) q.o.visible = porras;   /* PN12 (CA19): en 546 Pisístrato vuelve y sus porras siguen en la acrópolis (Heródoto 1.60–64) */
    for (const p of Q.hop) p.oculta = !mu.hoplitasEnfrente; for (const o of Q.corri) o.visible = !!mu.corrilloArmado; Q.armas.visible = !!mu.solonArmas;
  }
  function iniciarGua(d, a) {
    const G = globalThis.POLITEIA_MOTOR, M = ultM; clearTimeout(tViaje); cerrarDialogo(); quitarFoco(); ponerMapa(false); estado.destino = null; estado.queHablar = null; estado.hablando = null; solon.anda = false;
    const pre = { r0: G.resumen(M), ini0: ini, est0: M.estacion, anio0: M.anio, n0: M.cronica.length }; hechas.add(claveHecha(d.id, a.id)); crearGua();
    G.jugar(M, a.id); const sid = a.id.split('_').pop(), Q = guaM, T = GUA.T, A = GUA.acro, tb = () => innerWidth > innerHeight, S = API.guaFaseS;
    const focoAs = { x: T.x + 1.2, z: T.z + 3.2 }, camAs = (dt) => salCam(focoAs, tb() ? API.guaDT : API.guaD, 0.45, 0.12, dt);
    const vig = sid === 'vigilada', ptsA = Q.porras.map((q) => ({ x: q.x, y: Hp(q.x, q.z) + 1.2, z: q.z })).concat(vig ? Q.hop.map((p) => ({ x: p.x, y: Hp(p.x, p.z) + 1, z: p.z })) : []), fA = { x: A.x, z: A.z + (vig ? 4 : 3) }, azA = azLibre(fA.x, fA.z, API.guaAcroD, 0.3, ptsA, vig ? 1.25 : 0.25);
    const camAcro = (dt) => salCam(fA, (vig ? 1.2 : tb() ? 0.8 : 1) * API.guaAcroD, vig && tb() ? 0.5 : 0.3, azA, dt);
    const subir = (t) => { const u = sstep(0, S * 0.75, t); for (const [i, q] of Q.porras.entries()) { const de = 14 + (i % 5) * 0.6, z = q.z + de * (1 - u); q.o.visible = true; q.o.position.set(q.x, Hp(q.x, z) + (u < 1 ? Math.abs(Math.sin(t * 6 + i)) * 0.05 : 0), z); q.o.rotation.y = u < 1 ? Math.PI : 0; } };
    const asam = (tit, lin) => ({ n: 'asamblea', s: S, ini: () => { solon.x = T.x - 1.6; solon.z = T.z + 3.4; solon.yaw = Math.atan2(1.4 + 1.6, 1.8 - 3.4); solon.dy = 0; Q.pis.visible = true; for (const o of Q.corro) o.visible = true; asamTexto(tit, lin); solon.gest = { tipo: 'brazos', t0: estado.t, dur: 1.8 }; }, cada: (t, dt) => camAs(dt) });
    let fases;
    if (sid === 'dar') fases = [asam('La Asamblea le da la guardia', 'Cincuenta hombres con porra, solo para él.'),
      { n: 'acropolis', s: S, ini: () => { $('asam').classList.add('pa-no'); asamTexto('Las porras suben a la acrópolis', 'Con ellas, Pisístrato se hará tirano.'); cam.az = azA; }, cada: (t, dt) => { subir(t); camAcro(dt); } }];
    else if (sid === 'negar') {
      const fx = Math.sin(UMBRAL.yaw), fz = Math.cos(UMBRAL.yaw), fAr = { x: UMBRAL.x + fx * 0.8 + fz * 0.7, z: UMBRAL.z + fz * 0.8 - fx * 0.7 }, azAr = azLibre(fAr.x, fAr.z, 8, 0.26, [{ x: fAr.x, y: Hp(fAr.x, fAr.z) + 1, z: fAr.z }, { x: Q.armas.position.x, y: Q.armas.position.y + 0.6, z: Q.armas.position.z }, { x: UMBRAL.x + fx * 1.2, y: Hp(UMBRAL.x, UMBRAL.z) + 1.5, z: UMBRAL.z + fz * 1.2 }], azSinEstorbo(fAr, 8, 0.3, UMBRAL.yaw + 0.3)), Mo = Q.M0, ptsM = Q.corri.map((o) => ({ x: o.position.x, y: o.position.y + 1.2, z: o.position.z })), azM = azLibre(Mo.x, Mo.z, 13, 0.32, ptsM, -0.6);
      fases = [asam('Solón habla en contra', '«He defendido la patria cuanto pude.»'),
        { n: 'armas', s: S, ini: () => { solon.x = UMBRAL.x + fx * 1.2; solon.z = UMBRAL.z + fz * 1.2; solon.yaw = UMBRAL.yaw + Math.PI; solon.dy = 0; Q.pis.visible = false; for (const o of Q.corro) o.visible = false; $('asam').classList.add('pa-si'); asamTexto('Solón deja sus armas a la puerta', 'Que otros defiendan ahora la ciudad.'); },
          cada: (t, dt) => { Q.armas.visible = t > 1.6; Q.armas.scale.setScalar(Math.max(0.01, sstep(1.6, 2.4, t))); salCam(fAr, tb() ? 6 : 8, tb() ? 0.4 : 0.26, azAr, dt); } },
        { n: 'montana', s: S, ini: () => { $('asam').classList.remove('pa-si'); $('asam').classList.add('pa-no'); asamTexto('La Montaña se arma', 'Los de Pisístrato, en corrillo, con lanzas y porras.'); for (const o of Q.corri) o.visible = true; cam.az = azM; },
          cada: (t, dt) => { Q.corri.forEach((o, i) => { o.rotation.x = 0.05 * Math.sin(t * 3 + i); }); salCam(Mo, 13, tb() ? 0.42 : 0.32, azM, dt); } }];
    } else fases = [asam('Guardia corta y vigilada', 'Cincuenta porras; tus hoplitas, enfrente.'),
      { n: 'acropolis', s: S, ini: () => { asamTexto('Porras y hoplitas, frente a frente', 'Tus hombres vigilan a la guardia de Pisístrato.'); for (const p of Q.hop) p.oculta = false; cam.az = azA; }, cada: (t, dt) => { subir(t); camAcro(dt); } }];
    const Z = { tipo: 'guardia', sid, d, a, pre, fases, fin: finGua }; salEmpezar(Z); cam.gua = Z; return Z;
  }
  function finGua() {
    const Z = cam.sal; quitarSal(); cam.gua = null; const Q = guaM, A = GUA.acro; for (const q of Q.porras) { q.o.position.set(q.x, Hp(q.x, q.z), q.z); q.o.rotation.set(0, 0, 0); } Q.armas.scale.setScalar(1);
    solon.oculta = false; solon.dy = 0; solon.anda = false; estado.destino = null; estado.hablando = null;
    API.guaVistas = (API.guaVistas || 0) + 1; API.guaUltima = Z.sid; aplicarMotor(); guiaDecide(Z.d.id);
    /* dónde queda Solón: negar, ante su puerta (las armas a la vista); dar y vigilada, al pie de la acrópolis mirando a las porras. Cámara al hombro (alHombro evita tejados) */
    const fx = Math.sin(UMBRAL.yaw), fz = Math.cos(UMBRAL.yaw), P = Z.sid === 'negar' ? { x: UMBRAL.x + fx * 4.2, z: UMBRAL.z + fz * 4.2, yaw: UMBRAL.yaw + Math.PI } : { x: A.x + 1.5, z: A.z + 13, yaw: Math.PI };
    solon.x = P.x; solon.z = P.z; solon.yaw = P.yaw; cam.tx = solon.x; cam.tz = solon.z; cam.dy = 0; cam.hablaT = 0; alHombro(); cam.foco = { x: solon.x, z: solon.z };
    if (Z.sid === 'negar') { const f = { x: (solon.x + Q.armas.position.x) / 2, z: (solon.z + Q.armas.position.z) / 2 }; cam.foco = f; cam.az = azSinEstorbo(f, 7, 0.46, solon.yaw + Math.PI); cam.d = 7; cam.el = 0.46; }   /* PN12b: algo más alta, por encima de los toldos del ágora */   /* Solón y sus armas, sin puesto ni ánfora delante */
    dialogo = { p: Z.d.p, v: Z.d.v, id: Z.d.id, acts: Z.d.acts, t0: performance.now() }; trasDecidir(dialogo, Z.a, Z.pre);
  }
  function guaVista() {   // para el examinador y las pruebas: qué cae en cuadro (sin nada delante)
    const Q = guaM; if (!Q) return null; camera.updateMatrixWorld(); const v = new THREE.Vector3(), wp = new THREE.Vector3(), fr = cam.sal ? $('asam').querySelector('.pa-abajo').getBoundingClientRect().top : innerHeight, lin = $('linea').getBoundingClientRect().bottom;
    const dentro = (x, y, z) => { v.set(x, y, z).project(camera); const sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight; if (!(v.z < 1 && sx > 4 && sx < innerWidth - 4 && sy > lin && sy < fr)) return false;
      vD.set(x, y, z).sub(camera.position); const dl = vD.length(); rc.set(vO.copy(camera.position), vD.normalize()); rc.near = 0; rc.far = Math.max(0.1, dl - 1.2); return !rc.intersectObjects(solidos, true).length; };
    const enC = (o, h = 1.2) => o.visible && dentro(o.getWorldPosition(wp).x, wp.y + h, wp.z);
    /* PN12b: qué parte del cuadro tapa un toldo (rejilla de 5×5 rayos hasta el foco): un plano no puede quedar tras la tela de un puesto */
    let tapa = 0; { const df = cam.foco ? Math.hypot(camera.position.x - cam.foco.x, camera.position.z - cam.foco.z) + 1 : 12; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { vD.set(-0.8 + i * 0.4, -0.8 + j * 0.4, 0.5).unproject(camera).sub(camera.position).normalize(); rc.set(vO.copy(camera.position), vD); rc.near = 0; rc.far = df; if (rc.intersectObjects(toldoMallas.filter((o) => o.visible), false).length) tapa++; } }
    return { activo: Q.activo, fase: cam.sal && cam.gua ? cam.sal.fases[cam.sal.fi].n : null, sid: cam.gua ? cam.gua.sid : API.guaUltima || null, vistas: API.guaVistas || 0, titulo: $('asam').querySelector('.pa-franja b').textContent, linea: $('asam').querySelector('.pa-franja p').textContent,
      pisistrato: Q.pis.visible, pisVis: enC(Q.pis), pisCam: +Q.pis.getWorldPosition(wp).distanceTo(camera.position).toFixed(1), herCam: (() => { const h = gente.find((q) => q.voz === 'asamblea'); return h ? +Math.hypot(h.x - camera.position.x, Hp(h.x, h.z) + 1.5 - camera.position.y, h.z - camera.position.z).toFixed(1) : 99; })(), corro: Q.corro.filter((o) => o.visible).length, corroVis: Q.corro.filter((o) => enC(o)).length,
      porras: Q.porras.filter((q) => q.o.visible).length, porrasVis: Q.porras.filter((q) => enC(q.o)).length, hoplitas: Q.hop.filter((p) => !p.oculta).length, hoplitasVis: Q.hop.filter((p) => !p.oculta && dentro(p.x, Hp(p.x, p.z) + 0.9, p.z)).length,
      corrillo: Q.corri.filter((o) => o.visible).length, corrilloVis: Q.corri.filter((o) => enC(o)).length, armas: Q.armas.visible, armasVis: enC(Q.armas, 0.6), toldoTapa: +(tapa / 25).toFixed(2), solonVis: !solon.oculta && dentro(solon.x, Hp(solon.x, solon.z) + 1.5, solon.z), edad: edadVis.edad, baston: !!(edadVis.baston && edadVis.baston.visible) };
  }
  /* CA7: los textos que ve el jugador pasan por el glosario; las palabras ya glosadas se guardan en la partida (M.glosas) */
  function gl(t) { const V = voces(); if (!V || !V.glosar || !ultM || !t) return t; const s = new Set(ultM.glosas || []), n = s.size, o = V.glosar(t, s); if (s.size !== n) ultM.glosas = [...s]; return o; }

  /* ---------------- PN7·E2: Solón se presenta en el umbral de su casa (CA1) ----------------
     Tres frases de su vida, de cerca y de frente; se pasan tocando o deslizando, o solas cada 6,5 s (3 × 6,5 < 20 s).
     Fuentes: Aristóteles, Const. Aten. 2.2 (los pobres, esclavos de los ricos con sus hijos), 5.1–2 (los dos bandos eligen a Solón
     mediador y arconte); Plutarco, Solón 14 (los ricos lo aceptan por rico, los pobres por honrado). Dictamen: histórico. */
  const INTRO = ['Soy Solón, de Atenas. Los pobres deben tanto que los ricos los venden como esclavos, a ellos y a sus hijos.',
    'Los ricos tienen miedo: si el pueblo se alza, perderán sus tierras, y quizá la vida.',
    'Unos y otros me han elegido árbitro y arconte. Tengo un año para que Atenas no se rompa.'];
  let introI = -1, tIntro = 0, introX = 0, introAbajo = false, introCambio = 0, introAuto = false;
  const debeIntro = () => !!(ultM && ultM.paso === 0 && !ultM.fin && !marcaVista());
  function alHombro() {   // CA31: detrás del hombro, Solón grande; si detrás hay una casa, la cámara se va de lado (sin subir a vista de pájaro)
    cam.el = 0.22; cam.d = 5.2; cam.voy = 0; let mejor = solon.yaw + Math.PI;
    for (const k of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4, 1.75, -1.75]) { const a = solon.yaw + Math.PI + k, dh = Math.cos(0.22) * 5.2, cx = solon.x + Math.sin(a) * dh, cz = solon.z + Math.cos(a) * dh, cy = cabeza(solon) + Math.sin(0.22) * 5.2;
      if (obst.some((o) => Math.hypot(cx - o.x, cz - o.z) < o.r)) continue; const r = rayo(cx, cy, cz, solon); if (r.delante !== 0) continue;
      let bordes = 0; for (const sg of [-1, 1]) for (const ad of [0, 3]) { const fx = -Math.sin(a), fz = -Math.cos(a), lx = solon.x + fx * ad + Math.cos(a) * ((cam.hombro || 0) + sg * (1.0 + ad * 0.25)), lz = solon.z + fz * ad - Math.sin(a) * ((cam.hombro || 0) + sg * (1.0 + ad * 0.25)), ly = Hp(solon.x, solon.z) + 0.9, dx = lx - cx, dy = ly - cy, dz = lz - cz, dl = Math.hypot(dx, dy, dz); rc.set(vO.set(cx, cy, cz), vD.set(dx / dl, dy / dl, dz / dl)); rc.near = 0; rc.far = dl; if (rc.intersectObjects(solidos, true).length) bordes++; }   /* rayos a los bordes del cuadro, junto a Solón y un poco más allá */
      if (!bordes) { mejor = a; break; } if (mejor === solon.yaw + Math.PI && k === 0) mejor = a; }   /* sin pared pegada a los lados del cuadro; si no hay, la primera libre */
    cam.az = mejor;
  }
  function introVa(i, auto) {
    clearTimeout(tIntro); introI = i; introCambio = performance.now(); introAuto = !!auto; if (i >= INTRO.length) return introFin();
    const c = $('intro'); c.querySelector('.pc-intro-frase').textContent = '«' + INTRO[i] + '»'; c.querySelector('.pc-intro-puntos').textContent = INTRO.map((_, k) => (k === i ? '●' : '○')).join('');
    if (i > 0) solon.gest = { tipo: i === 1 ? 'brazos' : 'asiente', t0: estado.t, dur: 1.4 };
    tIntro = setTimeout(() => introVa(introI + 1, true), API.introMs);
  }
  function introIniciar() {
    cerrarDialogo(); quitarFoco(); ponerMapa(false); solon.x = UMBRAL.x; solon.z = UMBRAL.z; solon.yaw = UMBRAL.yaw; solon.anda = false; estado.destino = null; cam.tx = solon.x; cam.tz = solon.z;
    estado.hablando = solon; encuadre(solon, false, 2.6, 3); pista.style.opacity = 0; $('intro').hidden = false; introVa(0);
  }
  function introFin() { clearTimeout(tIntro); introI = -1; $('intro').hidden = true; if (estado.hablando === solon) estado.hablando = null; solon.yaw = aTimon(solon.x, solon.z); estado.destino = { x: ARRANQUE.x, z: ARRANQUE.z }; estado.queHablar = null; alHombro(); guiaIniciar(); }   // se vuelve hacia Timón, que le espera, y sale unos pasos de su puerta
  /* PN7c (fallo 7): un toque avanza UNA frase: cuenta solo si el dedo bajó en la presentación (no el toque de la tarjeta) y no justo
     después de otro cambio (doble disparo, o la frase acaba de pasar sola) */
  $('intro').addEventListener('pointerdown', (e) => { introX = e.clientX; introAbajo = true; e.preventDefault(); });
  $('intro').addEventListener('pointerup', (e) => { e.preventDefault(); const vale = introAbajo && performance.now() - introCambio > (introAuto ? 1500 : 450);   /* si la frase acaba de pasar sola, ese toque no salta otra */ introAbajo = false; if (vale && introI >= 0) introVa(introI + 1); void introX; });
  $('intro').addEventListener('pointercancel', () => { introAbajo = false; });

  /* ---------------- PN7: escenas directas para el examinador (E2–E6) y para las capturas ---------------- */
  function escena(id, semilla) {
    const G = globalThis.POLITEIA_MOTOR; if (!G || !solon) return false;
    try { localStorage.removeItem(MARCA); } catch (e) { /* sin almacenamiento */ }
    cam.plano = false; clearTimeout(tIntro); introI = -1; $('intro').hidden = true; pagCerrar(); lineaFija = null; if (cam.salto) { cam.salto = null; cam.foco = null; $('salto').hidden = true; } if (cam.relevo) finRelevo(); dichas.clear(); hechas.clear(); cerrarDialogo(); guiaPaso = null;
    if (cam.asam) quitarAsamblea(); if (cam.sal) { const Zs = quitarSal(); for (const n of Zs.naves || []) for (const f of n.gente) scene.remove(f); } if (cam.anq) anqReponer(cam.anq); cam.gua = null; clearTimeout(tViaje); if (anqM) anqM.rot = false; ponerGorro(false); if (cam.paseo) { cam.paseo = null; cam.foco = null; R.classList.remove('pa-on'); rotuloPaseo(''); } const M = G.nueva({ semilla: semilla || 7 }); aplicarMotor(M); if (opciones.alCambiar) opciones.alCambiar(M);
    solon.x = ARRANQUE.x; solon.z = ARRANQUE.z; solon.yaw = aTimon(ARRANQUE.x, ARRANQUE.z); cam.tx = solon.x; cam.tz = solon.z; alHombro();
    if (id === 'E2') { introIniciar(); return true; }
    guiaIniciar();
    if (id === 'E3') return true;
    if (id === 'E4') { guiaVa('b'); return hablarCon('puerta'); }
    if (id === 'E5') { guiaVa('e'); irALugar('nobles'); return hablarCon('nobles'); }
    if (id === 'E6') {   // una decisión con Megacles (un rato menos) y la guía lleva a la Asamblea: aro dorado bajo el heraldo
      guiaVa('e'); hablarCon('nobles'); responder(0); cerrarDialogo(); guiaVa('f');
      const h = guiaDe('asamblea'); solon.x = h.x + 1.6; solon.z = h.z + 7.2; solon.yaw = Math.atan2(h.x - solon.x, h.z - solon.z); solon.anda = false; estado.destino = null; cam.tx = solon.x; cam.tz = solon.z; alHombro(); return true;
    }
    /* PN8: E7, ante el heraldo con su dilema abierto; E11, queda 1 rato (el aviso, en el diálogo de Megacles); E12, fin de estación en el mundo */
    if (id === 'E7') { guiaVa('e'); hablarCon('nobles'); responder(0); cerrarDialogo(); guiaVa('f'); return hablarCon('asamblea'); }
    if (id === 'E8') { guiaVa('e'); hablarCon('nobles'); responder(0); cerrarDialogo(); guiaVa('f'); if (!hablarCon('asamblea') || !dialogo) return false; const i = dialogo.acts.findIndex((a) => a.id === 'ley_seisactia'); return i >= 0 && responder(i, true) && !!cam.asam; }   // PN10b: el corro y el debate de la seisáchtheia
    if (id === 'E11') { guiaVa('e'); hablarCon('nobles'); responder(0); cerrarDialogo(); guiaFin(); ultM.ratos = 1; aplicarMotor(); irALugar('nobles'); return hablarCon('nobles'); }
    /* PN9: S590, salto corto (cierra el verano de 594 → invierno de 590); E15, salto largo (cierra el invierno de 590 → verano de 561, Solón 73). En marcha */
    if (id === 'S590' || id === 'E15') {
      guiaFin(); const M2 = ultM, meta = id === 'S590' ? [-594, 'verano'] : [-590, 'invierno'];
      const gastar = () => { for (let k = 0; k < 5 && M2.ratos > 1; k++) { const a = G.acciones(M2).filter((x) => x.id !== 'cerrar' && x.posible !== false), e0 = M2.estacion; if (!a.length) break; G.jugar(M2, a[0].id); if (M2.estacion !== e0) break; } };
      for (let k = 0; k < 8 && !M2.fin && !(M2.anio === meta[0] && M2.estacion === meta[1]); k++) { const e0 = M2.estacion, a0 = M2.anio; gastar(); if (M2.estacion === e0 && M2.anio === a0) G.jugar(M2, 'cerrar'); }
      if (M2.fin) return false; gastar(); aplicarMotor(M2); if (opciones.alCambiar) opciones.alCambiar(M2);
      hablarCon('casa'); const i = dialogo ? dialogo.acts.findIndex((a) => a.id === 'cerrar') : -1; if (i < 0 || !responder(i)) return false;
      return pagClic('seguir') && !!cam.salto;
    }
    /* PN9 (CA5): E17, el cortejo en marcha (Solón muerto, Fócilo heredero); R17, el mismo relevo de verdad: se cierra la estación desde
       casa, «Seguir», el salto de años entero y después la escena. El bot educa y presenta al heredero y avanza hasta la estación en que muere Solón */
    /* PN12c (CA47): E17m, la muerte de Solón directa: el verano de 561 (E16), se cierra la estación desde casa y, sin esperar el salto, el funeral y Fócilo */
    if (id === 'E17m') { if (!escena('E16')) return false; hablarCon('casa'); const i = dialogo ? dialogo.acts.findIndex((a) => a.id === 'cerrar') : -1; if (i < 0 || !responder(i) || !pagClic('seguir')) return false;
      if (cam.salto) cam.salto.tt = cam.salto.dur; return true; }
    if (id === 'E17' || id === 'R17') {
      guiaFin(); const M2 = ultM;
      const gastar = () => { for (let k = 0; k < 5 && M2.ratos > 1; k++) { const a = G.acciones(M2).filter((x) => x.id !== 'cerrar' && x.posible !== false), e0 = M2.estacion; if (!a.length) break; const ed = a.find((x) => x.id === 'educar' || x.id === 'presentar'); G.jugar(M2, (ed || a[0]).id); if (M2.estacion !== e0) break; } };
      let listo = false; for (let k = 0; k < 40 && !M2.fin; k++) { gastar(); const C = JSON.parse(JSON.stringify(M2)); G.jugar(C, 'cerrar'); if (C.relevo && !C.fin) { listo = true; break; } G.jugar(M2, 'cerrar'); }
      if (!listo) return false; aplicarMotor(M2); if (opciones.alCambiar) opciones.alCambiar(M2);
      hablarCon('casa'); const i = dialogo ? dialogo.acts.findIndex((a) => a.id === 'cerrar') : -1; if (i < 0 || !responder(i) || !pagClic('seguir')) return false;
      if (id === 'E17' && cam.salto) cam.salto.tt = cam.salto.dur;   // E17: sin esperar el salto
      return id === 'R17' ? !!(cam.salto || cam.relevo) : true;
    }
    /* PN11 (E13 · CA17): verano de 594 con la ley de las deudas ya votada; Solón sube a la piedra del heraldo y recita «Salamina» */
    if (id === 'E13') { guiaFin(); const M2 = ultM; try { G.jugar(M2, 'ley_seisactia', { arg: 'pobres' }); } catch (e) { /* sin esa ley */ }
      for (let k = 0; k < 6 && !M2.fin && M2.paso < 1; k++) G.jugar(M2, 'cerrar');
      if (M2.fin || M2.paso !== 1) return false; aplicarMotor(M2); if (opciones.alCambiar) opciones.alCambiar(M2);
      solon.x = LUG.asamblea.x + 2; solon.z = LUG.asamblea.z + 8; cam.tx = solon.x; cam.tz = solon.z; return !!iniciarRecita(); }
    /* PN11 (CA21 · CA22 · CA20): E21, peste abierta y Solón ante el santuario cerrado con las piras detrás; E22, guerra abierta y la
       patrulla de hoplitas pasando ante tu casa (fuegos de vigía en los montes); E05, la estación en que vuelve Timón, hablando con él */
    if (id === 'E21' || id === 'E22') { guiaFin(); crisisPoner(id === 'E21' ? 'peste' : 'guerra'); if (!crisisM) return false;
      /* PN11: planos medidos con rayos cámara→objetivo (sin tejado delante). E21, desde el suroeste: el cordón de la puerta y dos piras en
         cuadro, Solón delante de cara a ellas. E22, a lo largo de la calle de la patrulla: la cámara mira a su punto medio y la sigue */
      const C = crisisM, S = LUG.santuario; let pl, foco;
      if (id === 'E21') { foco = { x: S.x + 4, z: S.z - 1 }; pl = { az: -0.3, d: 24, el: 0.2 }; solon.x = foco.x + Math.sin(pl.az) * 8; solon.z = foco.z + Math.cos(pl.az) * 8; solon.yaw = pl.az + Math.PI; }
      else { C.s = rutaHop[2] + 1.5; solon.x = ARRANQUE.x; solon.z = ARRANQUE.z; solon.yaw = Math.PI; const m = puntoHop(C.s - 2.25); foco = C.foco = { x: m.x, z: m.z }; pl = { az: 1.31, d: 28, el: 0.22 }; }
      API.planoCrisis = pl; solon.anda = false; estado.destino = null; cam.tx = foco.x; cam.tz = foco.z; cam.voy = 0; cam.hablaT = 0; cam.foco = foco; cam.az = pl.az; cam.d = pl.d; cam.el = pl.el; cam.dy = 0; return true; }   /* plano abierto: el humo y el cielo; la patrulla y los montes */
    if (id === 'E05') { guiaFin(); const M2 = ultM; for (let k = 0; k < 8 && !M2.fin && M2.paso < 2; k++) G.jugar(M2, 'cerrar');
      if (M2.fin || M2.paso !== 2) return false; aplicarMotor(M2); if (opciones.alCambiar) opciones.alCambiar(M2); return hablarCon('puerta'); }
    /* PN12 (E14 · CA18): invierno de 590; Solón entra en el ágora por el sur: el corrillo de la Montaña se vuelve hacia él, el sillón vacío al
       fondo, los otros dos corrillos a los lados y los puestos cerrados. E14a/E14b/E14c: lo mismo y, en tu casa, irse / tirano / diez arcontes, con su escena */
    if (/^E14[abc]?$/.test(id)) { guiaFin(); const M2 = ultM; for (let k = 0; k < 8 && !M2.fin && M2.paso < 2; k++) G.jugar(M2, 'cerrar');
      if (M2.fin || M2.paso !== 2) return false; aplicarMotor(M2); if (opciones.alCambiar) opciones.alCambiar(M2);
      if (id === 'E14') { const C = ANQ.centro; solon.x = C.x + 0.4; solon.z = C.z + 9.5; solon.yaw = Math.PI; solon.anda = false; estado.destino = null; cam.tx = solon.x; cam.tz = solon.z; cam.voy = 0; cam.hablaT = 0; cam.dy = 0; cam.plano = true;
        const tb = innerWidth > innerHeight; cam.foco = { x: C.x + (tb ? API.anqFxT : API.anqFx), z: C.z + (tb ? API.anqFzT : API.anqFz) }; cam.az = tb ? API.anqAzT : API.anqAz; cam.d = tb ? API.anqDT : API.anqD; cam.el = tb ? API.anqElT : API.anqEl; cam.planoLimpio = true;   /* PN12d: lo que se ponga entre la cámara y el ágora se oculta mientras dura el plano */   /* PN12c: desde el norte, el sillón, los corrillos y al fondo el barco en el Falero */ return true; }
      if (!hablarCon('casa') || !dialogo) return false; const i = dialogo.acts.findIndex((a) => a.id === 'dil_anarquia_' + { E14a: 'viaje', E14b: 'tirano', E14c: 'diez' }[id]); return i >= 0 && responder(i, true) && !!cam.anq; }
    /* PN12 (E16 · CA47): verano de 561 con Solón vivo (73). E16, en la Asamblea: Pisístrato herido ante el corro; E16a/b/c, el diálogo y su salida (dar, negar, vigilada) */
    if (/^E16[abc]?$/.test(id)) { guiaFin(); const M2 = ultM;
      const gastar = () => { for (let k = 0; k < 5 && M2.ratos > 1; k++) { const a = G.acciones(M2).filter((x) => x.id !== 'cerrar' && x.posible !== false), e0 = M2.estacion; if (!a.length) break; G.jugar(M2, a[0].id); if (M2.estacion !== e0) break; } };
      for (let k = 0; k < 12 && !M2.fin && M2.anio !== -561; k++) { const e0 = M2.estacion, a0 = M2.anio; gastar(); if (M2.estacion === e0 && M2.anio === a0) G.jugar(M2, 'cerrar'); }
      if (M2.fin || M2.anio !== -561 || M2.estacion !== 'verano') return false; aplicarMotor(M2); if (opciones.alCambiar) opciones.alCambiar(M2);
      const T = GUA.T; solon.x = T.x - 1.6; solon.z = T.z + 8.5; solon.yaw = Math.PI; solon.anda = false; estado.destino = null; cam.tx = solon.x; cam.tz = solon.z; cam.voy = 0; cam.hablaT = 0; cam.dy = 0;
      if (id === 'E16') { const tb = innerWidth > innerHeight; cam.foco = { x: T.x + 0.4, z: T.z + 4 }; cam.az = 0.12; cam.d = tb ? API.guaDT : API.guaD; cam.el = 0.45; return true; }
      if (!hablarCon('asamblea') || !dialogo) return false; const i = dialogo.acts.findIndex((a) => a.id === 'dil_guardia_' + { E16a: 'dar', E16b: 'negar', E16c: 'vigilada' }[id]); return i >= 0 && responder(i, true) && !!cam.gua; }
    if (id === 'E12') { guiaVa('e'); hablarCon('nobles'); responder(0); cerrarDialogo(); hablarCon('casa'); const i = dialogo ? dialogo.acts.findIndex((a) => a.id === 'cerrar') : -1; return i >= 0 && responder(i) && !!cam.vuelo; }
    return false;
  }
  /* cuánto mide Solón en la pantalla (CA31) y qué botones fijos hay (CA33: solo mapa y salir) */
  function altoGobernante() { camera.updateMatrixWorld(); const y = Hp(solon.x, solon.z), a = new THREE.Vector3(solon.x, y, solon.z).project(camera), b = new THREE.Vector3(solon.x, y + 1.8, solon.z).project(camera); return Math.round(Math.abs(a.y - b.y) / 2 * innerHeight); }
  function botonesFijos() {
    return [...R.querySelectorAll('button, [role="button"]')].filter((b) => { if (b.closest('#pc-bocadillo, #pc-pagina, #pc-intro') || b.id === 'pc-saltar') return false; const r = b.getBoundingClientRect(), cs = getComputedStyle(b); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && b.offsetParent !== null && getComputedStyle(b.parentElement).display !== 'none'; })
      .map((b) => b.getAttribute('aria-label') || b.textContent.trim());
  }

  /* ---------------- arranque ---------------- */
  let ult = performance.now(), cuadros = 0, tFps = ult;
  const gobernante = () => ({ x: solon.x, z: solon.z, anda: !!solon.anda, yaw: solon.yaw });
  const aPantalla = (x, z) => { const q = new THREE.Vector3(x, Hp(x, z) + 0.2, z).project(camera); return [(q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight]; };
  const API = window.__pciudad = { quienEn: (x, y, r = 40) => { const p = personaEn(x, y, r); return p ? (p.voz || p.nombre) : null }, responder, pruebaAtasco: () => { /* PN7e: Solón detrás de un puesto, mandado al otro lado */ const o = obst.filter((q) => q.r < 4)[0]; solon.x = o.x - o.r - 2.2; solon.z = o.z; solon.atasco = false; irA(o.x + o.r + 2.2, o.z); return { x: solon.x, z: solon.z }; }, solonEstado: () => ({ anda: !!solon.anda, destino: !!estado.destino, x: solon.x, z: solon.z }), reaccionMs: 5000, guiaEsperaS: 30, guiaCercaS: 25, guiaAyudaS: 6, ayudaToca: () => ayudaVis, bloqueo: false, hablarVecina: () => { const p = gente.find((q) => !q.voz && !q.oculta && q !== solon && q.nombre === 'Vecina'); if (p) hablar(p); return !!p; }, introMs: 6500, vueloMs: 4500, vuelo: () => (cam.vuelo ? { parada: cam.vuelo.i, de: cam.vuelo.paradas.length } : null), escena, planoInfo, holgura, pend: (x, z) => pend(x, z), alturaSuelo: (x, z) => H(x, z), altoGobernante, botonesFijos, linea: () => LINEA, intro: () => (introI >= 0 ? introI : null), saltarIntro: () => { if (introI >= 0) introFin(); }, introFrases: INTRO, aros: () => Object.entries(arosEsp).filter(([, m]) => m.visible).map(([k]) => k), timon: TIMON, introSigue: () => (introI >= 0 ? (introVa(introI + 1), true) : false), introVuelve: () => (introI >= 0 ? (introVa(0), true) : false), listo: false, fps: 0, dtMax: 0.1, estado, irA: (id) => irALugar(id), ponEn, mapa: (on) => ponerMapa(!!on), gobernante, aPantalla, lugares: LUG, hablarCon, responder, interlocutores: {}, obst, cam, genero: () => generoGrupos.map((g) => g.visible), avisos: () => avisosL.map((a) => a.txt), frase: () => $('frase').textContent, tocarAviso, motor: () => ultM, guia: () => guiaPaso, aroGuia: () => (guiaPaso === 'a' && guiaPunto && guiaOk ? { x: guiaPunto.x, z: guiaPunto.z, visible: aroSuelo.visible } : null), saltarGuia: () => guiaFin(), pagina: () => (pagAbierta ? $('pagina').innerText : null), seguir: () => pagClic('seguir'),
    /* PN9: el salto en marcha (null si no), la edad que se ve, poner una edad (pruebas) y los rótulos del mapa contra la línea de arriba */
    salto: () => { const Z = cam.salto; if (!Z) return null; const c = $('salto'); return { tt: Math.round(Z.tt * 100) / 100, dur: Z.dur, largo: Z.largo, n: Z.n, vistas: Z.vistas, titulo: c.querySelector('b').textContent, linea: c.querySelector('p').textContent,
      lineasVis: [c.querySelector('b'), c.querySelector('p')].filter((e) => e.textContent.trim()).length + (pagAbierta ? $('pagina').querySelectorAll('.pc-caja p, .pc-caja h2').length : 0), nuevas: Z.nuevas.length, crecidas: Z.nuevas.filter((o) => o.obj.visible && o.obj.scale.y >= o.k * 0.99).length }; },
    /* PN9 (CA5 · E17): el relevo en marcha (null si no), cuántos se han visto, el glosario y las salidas de Timón */
    caidaS: 4.8, caidaAlto: null, paseoPausa: false, paseoS: 3.5, mirarLeyes: (si = true, cerca = false) => { const ch = axGrupo.children, g0 = ch[0], cx = ch.length ? ch.reduce((a, g) => a + g.position.x, 0) / ch.length : LUG.agora.x, cz = g0 ? g0.position.z : LUG.agora.z + 7.2;   // PN10b: de cerca, el primer axon; si no, todas las señales
      if (si && cam.hombro) { API.hombroLeyes = cam.hombro; cam.hombro = 0; } else if (!si && API.hombroLeyes) { cam.hombro = API.hombroLeyes; API.hombroLeyes = 0; }
      R.classList.toggle('pa-on', si); cam.paseo = si ? { par: [cerca && g0 ? { x: g0.position.x, z: g0.position.z, az: 0.25, d: 3.6, el: 0.22, quieta: true } : { x: cx, z: cz, az: 0.05, d: 4 + ch.length * 2.6, el: 0.3, quieta: true }], tt: 0, i: -1, fija: true, sigue: () => {} } : null; if (!si) cam.foco = null; },
    vista: () => ({ parada: cam.paseo ? cam.paseo.parada : null, horoi: enCuadro(ptsHoroi()), barco: barcoRes ? Object.assign(enCuadro([{ x: barcoRes.position.x, y: 0.6, z: barcoRes.position.z }]), { z: +barcoRes.position.z.toFixed(2) }) : null, senales: enCuadro(ptsSenales()), rotulo: ($('paseo-rot') || {}).hidden === false ? $('paseo-rot').textContent : '', guia: ['guia', 'flecha', 'frase', 'avisos', 'toca'].filter((k) => { const e = $(k); return e && getComputedStyle(e).display !== 'none' && e.textContent.trim(); }) }), aplicar: (M) => aplicarMotor(M),   // PN10c
    mundoVis: () => ({ horoi: horoi.visible ? horoi.count : 0, caida: caida ? +caida.t.toFixed(2) : null, paseo: !!cam.paseo, barco: !!(barcoRes && barcoRes.visible), rescatados: rescatados.filter((p) => !p.oculta).length,
      campesinos: campesinos.filter((p) => !p.oculta).length, axones: axGrupo.children.filter((g) => g.userData.tipo === 'axon').length, estelas: axGrupo.children.filter((g) => g.userData.tipo === 'estela').length }),
    salRecitaD: 19, salLeyS: 4.5, salVersoS: 5, salZarpaS: 9, salVueltaS: 8, salZarpaD: 58, salLejosD: 95, salCubierta: 1.1, salAlto: null, salForzar: null,   // PN11 (E13): Salamina
    anqFx: 0, anqFz: 5, anqFxT: 0, anqFzT: 5, anqElT: 0.45, mirarSillon: () => { const S = anqM && anqM.sillon; if (!S) return false; cam.foco = { x: S.position.x, z: S.position.z }; cam.az = S.rotation.y + 0.35; cam.d = 4.2; cam.el = 0.22; cam.dy = 0.4; return true; }, anqFaseS: 6, anqIrseD: 30, anqIrseAz: -1.3, anqTiranoD: 13, anqTiranoAz: -0.35, anqDiezD: 19, anqDiezAz: 0.15, anqAz: 3.05, anqD: 27, anqEl: 0.5, anqAzT: 3.05, anqDT: 24, anqMirar: (az, d, el) => { cam.foco = { x: ANQ.centro.x, z: ANQ.centro.z + 1.5 }; cam.az = az; cam.d = d; cam.el = el; return anqVista(); }, anqVista, anqActs: () => (dialogo ? dialogo.acts.map((a) => a.id) : []),   // PN12 (E14): el año sin arconte
    saltoObras: () => obras.map((o) => ({ x: +o.x.toFixed(1), z: +o.z.toFixed(1), y: +o.obj.position.y.toFixed(1), t: o.templo ? 'T' : o.olivo ? 'o' : 'c' })),   /* PN12b: dónde caen las obras del salto (para encuadrar) */
    guaFaseS: 6, guaD: 17, guaDT: 12, guaAcroD: 19, anqCierreMs: 2600, guaVista, saltoCambios: () => { camera.updateMatrixWorld(); const v = new THREE.Vector3(), en = (o) => o.obj.visible && o.obj.scale.y > o.k * 0.6 && (v.set(o.x, o.obj.position.y + 1.5, o.z).project(camera), v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1);
      return { casas: obras.filter((o) => !o.templo && !o.olivo && en(o)).length, templo: obras.filter((o) => o.templo && en(o)).length, olivos: obras.filter((o) => o.olivo && en(o)).length }; },   /* PN12 (CA24): lo nuevo del salto que cae en pantalla */
    anqElegir: (sid) => { const i = dialogo ? dialogo.acts.findIndex((a) => a.id === 'dil_anarquia_' + sid) : -1; return i >= 0 && responder(i, true) && !!cam.anq; },
    salaminaPrueba: (r) => { API.salForzar = r; return true; }, salSaltar: () => { const Z = cam.sal; if (!Z) return false; Z.salta = true; Z.tt = Z.fases[Z.fi].s; return true; },
    salElegir: (sid) => { const i = dialogo ? dialogo.acts.findIndex((a) => a.id === 'dil_salamina_' + sid) : -1; return i >= 0 && responder(i, true) && !!cam.sal; },
    salActs: () => (dialogo ? dialogo.acts.map((a) => a.id) : []),
    sal: () => { const Z = cam.sal; camera.updateMatrixWorld(); const v = new THREE.Vector3(), W = innerWidth, Hh = innerHeight, fr = $('asam').querySelector('.pa-abajo').getBoundingClientRect(), lin = $('linea').getBoundingClientRect(), arriba = Z ? fr.top : Hh;
      const dentro = (x, y, z) => { v.set(x, y, z).project(camera); const sx = (v.x + 1) / 2 * W, sy = (1 - v.y) / 2 * Hh; return v.z < 1 && sx > 0 && sx < W && sy > lin.bottom && sy < arriba; };
      const r = { fase: Z ? Z.fases[Z.fi].n : null, tipo: Z ? Z.tipo : null, res: Z ? Z.res || null : null, titulo: $('asam').querySelector('.pa-franja b').textContent, linea: $('asam').querySelector('.pa-franja p').textContent, franjaArriba: Math.round(fr.top), franjaAlto: Math.round(fr.height), gorro: !!(gorro && gorro.parent), recitas: API.recitasVistas || 0, flotas: API.flotasVistas || 0 };
      if (Z && Z.figs) { r.figuras = Z.figs.length; r.visibles = Z.figs.filter((f) => dentro(f.o.position.x, f.o.position.y + 1.6, f.o.position.z) && dentro(f.o.position.x, f.o.position.y + 0.3, f.o.position.z)).length; r.solon = dentro(solon.x, Hp(solon.x, solon.z) + solon.dy + 1.7, solon.z) && dentro(solon.x, Hp(solon.x, solon.z) + solon.dy + 0.2, solon.z); r.solonArriba = solon.dy > 1; }
      if (Z && Z.naves) r.naves = Z.naves.map((n) => ({ d: Math.round((n.obj.position.x - SAL_F.x) * salDir.x + (n.obj.position.z - SAL_F.z) * salDir.z),   /* cuánto han avanzado hacia Salamina (m) */ vis: !!dentro(n.obj.position.x, 1.5, n.obj.position.z) }));
      if (salM) r.mundo = { hoguera: salM.hog.visible, hogueraVis: salM.hog.visible && dentro(SAL_O.x, SAL_O.y + 8, SAL_O.z), velas: salM.velas.filter((o) => o.visible).length, velasVis: salM.velas.filter((o) => o.visible && dentro(o.position.x, 8, o.position.z)).length, bandera: salM.bandera.visible, embajadores: salM.emb.filter((o) => o.visible).length, barcosPuerto: barcos.filter((b) => b.obj.visible).length };
      return r; },
    crisisVista, crisisQuitar, crisisPoner, hopVel: 1, tJuego: () => estado.t,
    camVista: () => { camera.updateMatrixWorld(); const c = camera.position; return { sobre: +(c.y - Math.max(0, Hp(c.x, c.z))).toFixed(2), delante: rayo(c.x, c.y, c.z, solon).delante, muelle: !!enMuelle(solon.x, solon.z) }; },   /* PN11: la cámara por encima del agua y sin nada entre ella y Solón */ timonVista: () => { const p = gente.find((q) => q.voz === 'puerta'); return p ? { nombre: p.nombre, hijo: !!timonFig && p.obj === timonFig.hijo, vuelta: p.vuelta || null, d: +Math.hypot(p.x - solon.x, p.z - solon.z).toFixed(1), habla: estado.hablando === p, texto: estado.hablando === p ? bocadillo.textContent : '' } : null; },
    asamD: 18, asamCercaD: null, asamCorroS: 3, asamOradorS: 5, asamSolonS: 3.5, asamGrupoS: 3.2, asamResultadoS: 5, asamAlto: null, rngVoto: null, asambleasVistas: 0, asamArg: (a) => elegirArg(a),
    asam: () => { const Z = cam.asam; if (!Z) return null; camera.updateMatrixWorld(); const v = new THREE.Vector3(), W = innerWidth, Hh = innerHeight;
      const dentro = (x, y, z) => { v.set(x, y, z).project(camera); const sx = (v.x + 1) / 2 * W, sy = (1 - v.y) / 2 * Hh; return v.z < 1 && sx > 0 && sx < W && sy > 0 && sy < Hh ? [sx, sy] : null; };
      const fr = $('asam').querySelector('.pa-abajo').getBoundingClientRect(), lin = $('linea').getBoundingClientRect();
      let vis = 0, cabezas = 0, tapadas = 0, enCuadro = 0; for (const f of Z.figs) { const a = f.o.userData.alto * f.o.scale.x, pie = dentro(f.x, f.y + 0.1, f.z), cab = dentro(f.x, f.y + a, f.z); if (pie && cab) vis++; if (cab) enCuadro++; if (cab && cab[1] < fr.top && cab[1] > lin.bottom) cabezas++; if (cab && cab[0] > fr.left && cab[0] < fr.right && cab[1] > fr.top && cab[1] < fr.bottom) tapadas++; }
      const ors = Z.ors.map((o) => { const c = dentro(o.x, Hp(o.x, o.z) + 1.7, o.z); return { id: o.id, nombre: o.nombre, enPantalla: !!c && c[1] < fr.top && c[1] > lin.bottom }; });
      return { fase: Z.fase, tt: Math.round(Z.tt * 100) / 100, orador: Z.fase === 'orador' ? Z.ors[Z.i].id : null, i: Z.i, gi: Z.gi, figuras: Z.figs.length, visibles: vis, cabezasLibres: cabezas, enCuadro, tapadas, guiaVis: [...R.querySelectorAll('#pc-guia,#pc-saltar,#pc-flecha')].filter((e) => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0 && e.textContent.trim()).length, oradores: ors,
        args: [...$('asam').querySelectorAll('.pa-args button')].map((b) => b.dataset.arg), brazos: Z.figs.filter((f) => f.alza > 0.9 && f.brazo.visible).length, si: Z.si, no: Z.no, v: Z.v ? { sale: Z.v.sale, si: Z.v.si, no: Z.v.no, arg: Z.v.arg } : null,
        titulo: $('asam').querySelector('.pa-franja b').textContent, linea: $('asam').querySelector('.pa-franja p').textContent, cuenta: $('asam').querySelector('.pa-cuenta').textContent, franjaAlto: Math.round(fr.height), franjaArriba: Math.round(fr.top) }; },
    asamSaltar: () => { const Z = cam.asam; if (!Z) return false; Z.salta = true; if (Z.fase === 'corro') Z.tt = Z.durCorro; else if (Z.fase === 'orador') Z.tt = Z.durOrador; else if (Z.fase === 'solon') Z.tt = Z.durSolon; else if (Z.fase === 'voto') Z.tt = Z.durGrupo; else if (Z.fase === 'resultado') Z.tt = Z.durResultado; return true; },
    asamPrueba: (arg, rng) => { const G = globalThis.POLITEIA_MOTOR, Z = cam.asam; if (!G || !Z) return null; const C = JSON.parse(JSON.stringify(ultM)); C.rng = rng | 0; G.jugar(C, Z.a.id, { arg }); return G.resumen(C).votacion; },
    dilemaMs: 6000, dilemaVis: null, relevoMundoS: 7.5, relevoCaraS: 6.5, relevoAlto: null, relevosVistos: 0,
    relevo: () => { const Z = cam.relevo; if (!Z) return null; const c = $('salto'); return { tt: Math.round(Z.tt * 100) / 100, fase: Z.fase, causa: Z.causa, lecho: !!Z.lecho, personas: Z.personas, brazos: Z.brazos.length, inclinadas: Z.inclinadas || 0, canasDifunto: Z.canasDifunto, titulo: c.querySelector('b').textContent, linea: c.querySelector('p').textContent, figura: solon.figura || MODS.solon, nombre: solon.nombre }; },
    figura: () => ({ figura: solon.figura || MODS.solon, nombre: solon.nombre, linea: $('linea').textContent }),
    glosa: (t) => gl(t), glosas: () => (ultM && ultM.glosas ? ultM.glosas.slice() : []),
    timon: () => accionesTimon().map((a) => ({ id: a.id, txt: a.textoTimon, coste: a.pistaTimon })),
    megacles: () => ({ joven: megU ? megU.joven.value : null, canoso: !!megacles.edadVieja, encorva: megacles.encorva || 0 }),
    edad: () => ({ edad: edadVis.edad, etapa: edadVis.etapa, canas: edadVis.u ? edadVis.u.canas.value : 0, baston: !!(edadVis.baston && edadVis.baston.visible), vel: Math.round(3.1 * VEL_EDAD[edadVis.etapa] * 100) / 100, encorva: solon ? solon.encorva || 0 : 0 }),
    ponEdad: (e) => { ponEdad(e); return API.edad(); },
    obras: () => obras.map((o) => ({ templo: !!o.templo, visible: o.obj.visible, desde: o.desde })),
    rotSolapes: () => { const L = $('linea').getBoundingClientRect(), V = [...$('rotulos').querySelectorAll('.pc-rot')].filter((r) => r.style.display !== 'none' && r.style.visibility !== 'hidden').map((r) => r.getBoundingClientRect()).filter((b) => b.width > 0);
      const cruza = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      return { n: V.length, solapes: V.filter((b) => cruza(b, L)).length, cortados: V.filter((b) => b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight).length, linea: Math.round(L.bottom), arriba: V.length ? Math.round(Math.min(...V.map((b) => b.top))) : null }; },
    saltoCortoS: 6.5, saltoLargoS: 14, repetir: () => pagClic('repetir'), esperan: () => esperanIds.slice(), camposSecos: () => secoMeta > 0.5, corrillo: () => corrillo.filter((p) => !p.oculta).length, muelle: () => ({ carga: cargaGrupos.every((g) => g.visible) && cargaGrupos.length > 0, plata: plataGrupos.length > 0 && plataGrupos.every((g) => g.visible) }), humoActivo: () => humos.filter((h) => !h.off).length + '/' + humos.length,
    /* PN7b: para la prueba del recorrido real: dónde queda el aro de la guía (en pantalla, tapado) y si hay flecha; a cuánto queda la cámara; quién está en pantalla */
    vistaAro: () => ({ ...vistaAro }), hayPersona: (x, y, r = 90) => !!personaEn(x, y, r), campesino: () => gente.some((q) => q.nombre === 'Campesino' && Math.hypot(q.x - LUG.puerta.x, q.z - LUG.puerta.z) < 8), elevacion: () => { const c = camera.position, dx = c.x - solon.x, dz = c.z - solon.z; return Math.atan2(c.y - cabeza(solon), Math.hypot(dx, dz)); },
    enPantalla: (voz) => { const q = gente.find((g) => g.voz === voz); if (!q) return null; camera.updateMatrixWorld(); const a = posGente(q, 0.1).project(camera), b = posGente(q, 1.7).project(camera), sx = (a.x + 1) / 2 * innerWidth, y0 = (1 - a.y) / 2 * innerHeight, y1 = (1 - b.y) / 2 * innerHeight; return { x: sx, y0, y1, dentro: a.z < 1 && sx > 0 && sx < innerWidth && y1 > 0 && y0 < innerHeight, alto: Math.abs(y0 - y1), tapado: tapa(camera.position.x, camera.position.y, camera.position.z, q.x, Hp(q.x, q.z) + 1.2, q.z, 0.3) }; } };
  /* PN7d: para el recorrido de pruebas. paredLado(): lo más cerca que hay un sólido (en m) en cada tercio lateral del cuadro (rayos desde
     la cámara). humoEnPantalla(): cuántos humos activos y bien opacos caen dentro de la pantalla, con la mayor opacidad y el ancho en px.
     cajaSolon(): su caja en pantalla. dedoCaja(): la del círculo de ayuda (si se ve). */
  Object.assign(API, {
    paredLado: () => { camera.updateMatrixWorld(); camera.updateProjectionMatrix(); const r = { izq: Infinity, der: Infinity }, rr = new THREE.Raycaster(), ss = solidos.concat(toldoMallas);
      for (const nx of [-0.98, -0.8, -0.6, -0.4, 0.4, 0.6, 0.8, 0.98]) for (const ny of [-0.6, -0.2, 0.2, 0.6, 0.9]) { rr.setFromCamera(new THREE.Vector2(nx, ny), camera); rr.near = 0.05; rr.far = 8; const h = rr.intersectObjects(ss, true)[0]; if (h) { const k = nx < 0 ? 'izq' : 'der'; r[k] = Math.min(r[k], Math.round(h.distance * 100) / 100); } }
      return r; },
    humoEnPantalla: () => { camera.updateMatrixWorld(); let n = 0, op = 0, ancho = 0; const pts = [], v = new THREE.Vector3();
      for (const h of humos) { if (h.off || h.sp.material.opacity < 0.35) continue; v.copy(h.sp.position).project(camera); if (v.z > 1 || Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.95) continue;
        const w = h.sp.scale.x / (camera.position.distanceTo(h.sp.position) * 2 * Math.tan(camera.fov * Math.PI / 360)) * innerHeight; n++; op = Math.max(op, h.sp.material.opacity); ancho = Math.max(ancho, w); pts.push([Math.round((v.x + 1) / 2 * innerWidth), Math.round((1 - v.y) / 2 * innerHeight), Math.round(w), Math.round(h.sp.material.opacity * 100) / 100]); }
      return { n, op: Math.round(op * 100) / 100, ancho: Math.round(ancho), pts }; },
    cajaSolon: () => { camera.updateMatrixWorld(); return cajaDe(solon); },
    tocaCaja: () => { if (!ayudaVis) return null; const r = tocaE.lastChild.getBoundingClientRect(); return { x0: r.left, x1: r.right, y0: r.top, y1: r.bottom }; },
    /* PN7f: para la prueba de toques. cuerpo(voz, h): dónde cae en pantalla el punto a h m sobre sus pies (null si detrás). ponSolon(voz, d, giro, camD):
       Solón a d m de esa persona (sitio libre), cámara detrás de él mirándola. elegida(): a quién va Solón (el aro). frase(): el aviso que se ve. elegir(voz): como tocarla */
    cuerpo: (voz, h) => { const p = gente.find((q) => q.voz === voz); if (!p) return null; camera.updateMatrixWorld(); const v = new THREE.Vector3(p.x, Hp(p.x, p.z) + (p.dy || 0) + h, p.z).project(camera); return v.z < 1 ? [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] : null; },
    ponSolon: (voz, d, giro = 0, camD = 5.4) => { const p = gente.find((q) => q.voz === voz); if (!p) return false; cerrarDialogo(); estado.destino = null; estado.queHablar = null; estado.sel = null; ponerMapa(false);
      for (let i = 0; i < 24; i++) { const a = giro + i * 0.7, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (Hp(x, z) < 0.8 || obst.some((o) => Math.hypot(x - o.x, z - o.z) < o.r + 0.8) || tapa(x, Hp(x, z) + 1.5, z, p.x, Hp(p.x, p.z) + 1.2, p.z, 0.3)) continue;
        solon.x = x; solon.z = z; solon.anda = false; solon.yaw = Math.atan2(p.x - x, p.z - z); cam.tx = x; cam.tz = z; cam.az = Math.atan2(x - p.x, z - p.z) + 0.3; cam.d = camD; cam.el = 0.3; cam.tocado = performance.now(); cam.libre = undefined; return true; }
      return false; },
    diag: () => ({ eleccion: diagEl, fin: diagFin, solon: { x: Math.round(solon.x * 10) / 10, z: Math.round(solon.z * 10) / 10, atasco: !!solon.atasco } }), elegida: () => (estado.sel ? estado.sel.voz || estado.sel.nombre : null), hablandoCon: () => (estado.hablando ? estado.hablando.voz || estado.hablando.nombre : null),
    frase: () => (+$('frase').style.opacity > 0 ? $('frase').textContent : ''), elegir: (voz) => { const p = gente.find((q) => q.voz === voz); if (p) irAHablar(p); return !!p; },
    /* PN7g (pruebas): poner a esperar a alguien con su aro, y dónde cae su aro en pantalla */
    esperaAro: (voz) => { if (!esperanIds.includes(voz)) esperanIds.push(voz); return true; },
    aroEn: (voz) => { const p = gente.find((q) => q.voz === voz); if (!p) return null; camera.updateMatrixWorld(); const o = sitioAro(p), v = new THREE.Vector3(o.x, o.y, o.z).project(camera); return v.z < 1 ? [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight] : null; } });
  function bucle(ahora) {
    if (muerto) return;
    const dt = Math.min(API.dtMax, (ahora - ult) / 1000); ult = ahora; paso(dt, ahora / 1000);
    renderer.render(scene, camera); guardarCuadro(); cuadros++; if (ahora - tFps > 1000) { API.fps = Math.round(cuadros * 1000 / (ahora - tFps) * 10) / 10; cuadros = 0; tFps = ahora; }
    raf = requestAnimationFrame(bucle);
  }
  async function cargar() {
    await new Promise((ok) => { if (voces()) return ok(); const sc = document.createElement('script'); sc.src = 'js/politeia-voces.js'; sc.onload = sc.onerror = () => ok(); document.head.appendChild(sc); });   // las voces (datos puros)
    await Promise.all([preloadStatic(['grie_casa', 'grie_casa_b', 'grie_casa_c', 'grie_casa_d', 'grie_casa_e', 'grie_templo', 'barco', 'aserradero', 'olivo', 'cipres', 'pino', 'prop_mesa', 'prop_cesto', 'prop_sacos', 'prop_vaso', 'prop_caja', 'prop_cajas', 'prop_carreta', 'prop_pozo']), UN.preload(['ciudadana', 'sacerdote', 'hoplitas']), ...[...new Set([...Object.values(MODS), ...EXTRA_GLB])].map(async (id) => { glbs[id] = await leerGLB('assets/personajes/' + id + '.glb'); })]);
    if (muerto) return;
    for (const [k, m] of Object.entries(listas)) {
      const g = staticInstances(k, m); if (!g) { console.warn('Falta la pieza', k); continue; }
      g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(g); solidos.push(g);
    }
    for (const [dic, lista] of [[cargaL, cargaGrupos], [plataL, plataGrupos]]) for (const [k, m] of Object.entries(dic)) { const g = staticInstances(k, m); if (!g) continue; g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(g); lista.push(g); solidos.push(g); }
    for (const [k, m] of Object.entries(genero)) { const g = staticInstances(k, m); if (!g) continue; g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(g); generoGrupos.push(g); solidos.push(g); }
    for (const b of BARCOS) { const obj = staticMesh('barco'); obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(obj); solidos.push(obj); barcos.push({ obj, m: b.m, a: b.a, ex: b.ex || 0 }); }
    barcoRes = staticMesh('barco'); barcoRes.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); barcoRes.position.set(2.3, -0.4, 44); barcoRes.rotation.set(0, Math.PI - 0.03, 0); barcoRes.scale.setScalar(0.4); barcoRes.visible = false; scene.add(barcoRes);   // PN10c: el barco de los rescatados, al otro lado del muelle
    crear(); prepararEdad(); prepararObras();
    cam.tx = solon.x; cam.tz = solon.z; alHombro(); pista.textContent = 'Toca el suelo para andar · arrastra para girar · pellizca para acercar';
    aplicarMotor(); if (debeIntro()) introIniciar(); else guiaIniciar();
    paso(0.016, 3.0); paso(0.016, 3.0);
    tPista = setTimeout(() => { pista.style.opacity = 0; }, 9000);
    $('fundido').style.opacity = 0; setTimeout(() => { const f = $('fundido'); if (f) f.remove(); }, 700);
    for (const p of gente) if (p.voz) API.interlocutores[p.voz] = true;
    API.listo = true; raf = requestAnimationFrame(bucle);
  }
  cargar().catch((e) => { console.error('Falló la carga de la ciudad', e); });

  function cerrarCiudad() {
    if (muerto) return; muerto = true; cancelAnimationFrame(raf); clearTimeout(tPista); clearTimeout(tFrase); clearTimeout(tCambio); clearTimeout(tIntro);
    for (const [t, f] of ev) removeEventListener(t, f);
    const libera = (m) => { for (const k in m) { const v = m[k]; if (v && v.isTexture) v.dispose(); } if (m.uniforms) for (const k in m.uniforms) { const v = m.uniforms[k].value; if (v && v.isTexture) v.dispose(); } m.dispose(); };
    scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(libera); });
    for (const t of Object.values(T)) t.dispose();
    renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) { /* sin contexto */ }
    R.remove(); if (window.__pciudad === API) delete window.__pciudad; if (actual === yo) actual = null;
  }
  $('salir').addEventListener('click', () => { if (opciones.alSalir) opciones.alSalir(); cerrarCiudad(); });
  aplicarMotor(opciones.motor);
  const yo = { cerrar: cerrarCiudad, aplicarMotor };
  return yo;

}
