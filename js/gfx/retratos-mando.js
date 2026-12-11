/* AQVILA · BT4: los RETRATOS de la batalla (lo pidió el jugador: «una imagen vale más que mil palabras», como las tarjetas de Total War).
   - retratoTropa: el soldado de cada tropa (el mismo de la batalla, js/gfx/soldado.js) de medio cuerpo, para la tarjeta de su manípulo.
   - retratoGeneral: tu general (assets/personajes/legado.glb, el lector de .glb de js/clases-ui.js), para el rincón donde comenta la batalla.
   Se pintan UNA vez al cargar, con el mismo renderer de la batalla (sin otro contexto WebGL: el PC es justo), en un trozo del lienzo que se
   copia al momento a una imagen; el cuadro siguiente lo tapa. Cada retrato es una imagen (dataURL) pequeña. */
import { THREE } from './models.js';

const W = 112, H = 140;
let luces = null;
function escena(fondo) {
  const sc = new THREE.Scene(); sc.background = new THREE.Color(fondo);
  if (!luces) luces = () => { const h = new THREE.HemisphereLight(0xfff1d6, 0x6a5438, 3.2), s = new THREE.DirectionalLight(0xffe2b8, 3.4), r = new THREE.DirectionalLight(0x9fb4e0, 0.9); s.position.set(-1.2, 3, -2.6); r.position.set(-2, 1.5, -1.5); return [h, s, r]; };
  for (const l of luces()) sc.add(l);
  return sc;
}
/* pinta sc con cam en la esquina de abajo del lienzo y lo copia a una imagen, sin tocar lo demás */
function foto(renderer, sc, cam) {
  const dom = renderer.domElement, pr = renderer.getPixelRatio(), v0 = new THREE.Vector4(), s0 = new THREE.Vector4(), t0 = renderer.getScissorTest();
  renderer.getViewport(v0); renderer.getScissor(s0);
  const fondo = renderer.getRenderTarget(); renderer.setRenderTarget(null);
  renderer.setViewport(0, 0, W, H); renderer.setScissor(0, 0, W, H); renderer.setScissorTest(true);
  renderer.render(sc, cam);
  const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2;
  c.getContext('2d').drawImage(dom, 0, dom.height - H * pr, W * pr, H * pr, 0, 0, c.width, c.height);
  renderer.setViewport(v0); renderer.setScissor(s0); renderer.setScissorTest(t0); renderer.setRenderTarget(fondo);
  return c.toDataURL('image/jpeg', 0.86);
}

/* N = el soldado cargado (cargarSoldado), SOLD = el módulo soldado.js. Medio cuerpo, girado un poco, en su postura de guardia */
export function retratoTropa(renderer, SOLD, N, fondo = '#3a1611', o = {}) {
  const s = N.niveles[0], t = SOLD.tropa(s, 1), sc = escena(fondo), alto = N.alto || 2;
  const clip = s.j.clips.guardia ? 'guardia' : 'quieto';
  t.pon(0, 0, 0, o.giro != null ? o.giro : Math.PI - 0.9, 0.37, 1); t.pose(0, clip, 0.4, t.muestra(clip, 0.4)); t.malla.count = 1;
  sc.add(t.malla);
  const cam = new THREE.PerspectiveCamera(26, W / H, 0.05, 40); const h = o.h || 0.9, d = o.d || 1.5, x = o.x != null ? o.x : 0.07; cam.position.set((x + 0.1) * alto, h * alto, -d * alto); cam.lookAt(x * alto, (h - 0.13) * alto, 0);
  try { return foto(renderer, sc, cam); } finally { sc.remove(t.malla); t.dispose(); }
}

let GENERAL = null;
export async function retratoGeneral(renderer, fondo = '#2a2014') {
  if (GENERAL) return GENERAL;
  const { leerGLB } = await import('../clases-ui.js');
  const m = await leerGLB('assets/personajes/legado.glb'), sc = escena(fondo);
  m.rotation.y = 0.35; sc.add(m);
  const cam = new THREE.PerspectiveCamera(22, W / H, 0.05, 40); cam.position.set(0, 1.56, 1.75); cam.lookAt(0, 1.5, 0);
  GENERAL = foto(renderer, sc, cam);
  sc.remove(m);
  return GENERAL;
}
