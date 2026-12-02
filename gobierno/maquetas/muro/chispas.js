/* OB-P1 · vuelta 9 · CHISPAS DE BRONCE: cuando paras un golpe con el aspis saltan unas pocas chispas en el punto del escudo (≈0,2 s).
   Barato: un solo Points con pocas partículas, que se suman como luz. No es una InstancedMesh: la medida de choques no la cuenta. */
import { THREE } from '../../../js/gfx/models.js';

const N = 48, VIDA = 0.22;

export function crearChispas(escena) {
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), vel = new Float32Array(N * 3), vida = new Float32Array(N), dura = new Float32Array(N);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size: 0.045, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const malla = new THREE.Points(geo, mat);
  malla.frustumCulled = false; malla.renderOrder = 5; malla.visible = false; malla.userData.nivel = null; escena.add(malla);
  let sig = 0;
  /* salta(x, y, z, dx, dz): una rociada en (x, y, z), abierta sobre todo hacia (dx, dz) (de donde vino el golpe) */
  function salta(x, y, z, dx = 0, dz = 0, n = 12) {
    const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    for (let q = 0; q < n; q++) {
      const i = sig; sig = (sig + 1) % N;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      const v = 1.6 + 2.4 * Math.random(), ax = (Math.random() - 0.5) * 2, ay = 0.2 + Math.random() * 0.9, az = (Math.random() - 0.5) * 2;
      vel[i * 3] = (dx * 0.9 + ax * 0.7) * v; vel[i * 3 + 1] = ay * v; vel[i * 3 + 2] = (dz * 0.9 + az * 0.7) * v;
      dura[i] = vida[i] = VIDA * (0.6 + 0.6 * Math.random());
    }
    malla.visible = true;
  }
  /* paso(dt): mueve y apaga (al sumarse como luz, oscurecer el color es desvanecer) */
  function paso(dt) {
    if (!malla.visible) return; let vivas = 0;
    for (let i = 0; i < N; i++) {
      if (vida[i] <= 0) { col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 0; continue; }
      vida[i] -= dt; vivas++;
      vel[i * 3 + 1] -= 9 * dt;
      pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
      const k = Math.max(0, vida[i] / dura[i]);
      col[i * 3] = 1.0 * k; col[i * 3 + 1] = 0.72 * k * k; col[i * 3 + 2] = 0.32 * k * k * k;   /* bronce caliente que se enfría */
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
    if (!vivas) malla.visible = false;
  }
  return { salta, paso, malla };
}
