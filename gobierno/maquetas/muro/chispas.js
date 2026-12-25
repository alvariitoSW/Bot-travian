/* OB-P1 · v10a · CHISPAS DE BRONCE: cuando paras un golpe con el aspis saltan chispas en el borde del escudo (≈0,25 s) y un destello.
   Licencia de juego: MÁS GRANDES DE LO REAL para que se lean en el móvil (el bronce sobre bronce da una chispa corta y pobre: dictamen de la spec).
   El tamaño va en PÍXELES DE PANTALLA (no en metros: a 0,045 m eran seis cuadraditos invisibles), cada chispa es un disco redondo con núcleo claro
   y se suma como luz. Un solo Points con sombreador propio; no es una InstancedMesh: la medida de choques no la cuenta. */
import { THREE } from '../../../js/gfx/models.js';

const N = 48, VIDA = 0.34, NDEST = 1;   /* CERCA-1: viven ≥ 0,26 s (≥ 8 cuadros a 30/s) */   /* v10f: más chispas, más pequeñas y más rápidas (salen despedidas del borde), destello corto */   /* chispas + 1 destello en el último puesto */

export function crearChispas(escena) {
  const T = N + NDEST, pos = new Float32Array(T * 3), col = new Float32Array(T * 3), tam = new Float32Array(T), tv = new Float32Array(T), vel = new Float32Array(T * 3), vida = new Float32Array(T), dura = new Float32Array(T), t0 = new Float32Array(T);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aTam', new THREE.BufferAttribute(tv, 1));   /* tv = tam según el modo (para medir) */
  const mat = new THREE.ShaderMaterial({
    uniforms: { uPx: { value: 1 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: 'attribute vec3 aCol; attribute float aTam; uniform float uPx; varying vec3 vC; void main(){ vC = aCol; gl_PointSize = aTam * uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; float a = 1.0 - smoothstep(0.62, 1.0, d); float nuc = 1.0 - smoothstep(0.0, 0.5, d); gl_FragColor = vec4(vC * a + vec3(1.0, 0.92, 0.7) * nuc * 0.55 * (vC.r), 1.0); }'
  });
  const malla = new THREE.Points(geo, mat);
  malla.frustumCulled = false; malla.renderOrder = 6; malla.visible = false; malla.userData.nivel = null; escena.add(malla);
  /* CERCA-1 · el destello ilumina: una luz de punto cálida en el chispazo (siempre en la escena, a 0 si no hay chispazo: no recompila) */
  const luz = new THREE.PointLight(0xffa850, 0, 3.2, 2); escena.add(luz); let luzV = 0, luzD = 1;
  const api = { malla, luz, oculta: false, modo: 0, px: 1, vivas: 0 };   /* modo: 0 todo, 'chispas' solo los discos, 'destello' solo el destello (para medir qué píxeles son de cada cosa) */
  let sig = 0, cuenta = 0;
  /* salta(x, y, z, dx, dz, fuerza): una rociada en (x, y, z), abierta sobre todo hacia (dx, dz) (de donde vino el golpe). fuerza 1 = parada a tiempo (22 chispas y destello corto), 0,5 = bloqueo */
  function salta(x, y, z, dx = 0, dz = 0, fuerza = 1, fuera = null) {   /* fuera: [x, y, z] hacia fuera del borde del aspis (CERCA-1: saltan del canto hacia fuera, no sobre la cara) */
    const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const n = Math.round(26 * Math.min(1, fuerza)), fo = fuera && Math.hypot(fuera[0], fuera[1], fuera[2]) > 1e-4 ? fuera.map(v => v / Math.hypot(fuera[0], fuera[1], fuera[2])) : null;
    for (let q = 0; q < n; q++) {
      const i = sig; sig = (sig + 1) % N;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      const v = 2.6 + 3.2 * Math.random(),   /* v10f: despedidas hacia los lados y algo abajo, no en surtidor sobre el yelmo */
      ax = (Math.random() - 0.5) * 2, ay = -0.25 + Math.random() * 0.8, az = (Math.random() - 0.5) * 2;
      if (fo) { vel[i * 3] = (fo[0] * 1.1 + dx * 0.35 + ax * 0.45) * v; vel[i * 3 + 1] = (fo[1] * 1.1 + ay * 0.5) * v; vel[i * 3 + 2] = (fo[2] * 1.1 + dz * 0.35 + az * 0.45) * v; }
      else { vel[i * 3] = (dx * 0.7 + ax * 0.9) * v; vel[i * 3 + 1] = ay * v; vel[i * 3 + 2] = (dz * 0.7 + az * 0.9) * v; }
      dura[i] = vida[i] = VIDA * (0.78 + 0.22 * Math.random()); tam[i] = 7 + 5 * Math.random();   /* CERCA-1: más grandes (7–12 px) */
    }
    /* el destello: un disco suave que se apaga en ≈0,1 s (v10f: 36 px, no la bola de 70) */
    const d = N; pos[d * 3] = x; pos[d * 3 + 1] = y; pos[d * 3 + 2] = z; vel[d * 3] = vel[d * 3 + 1] = vel[d * 3 + 2] = 0; dura[d] = vida[d] = 0.22; tam[d] = 64 * (0.6 + 0.4 * fuerza);   /* CERCA-1: destello de 0,22 s y 64 px */
    luz.position.set(x + (fo ? fo[0] * 0.15 : 0), y + (fo ? fo[1] * 0.15 : 0), z + (fo ? fo[2] * 0.15 : 0)); luzV = 2.5 * fuerza; luzD = 0.22;
    cuenta += n; malla.visible = !api.oculta;
  }
  /* paso(dt): mueve y apaga (al sumarse como luz, oscurecer el color es desvanecer) */
  function paso(dt) {
    mat.uniforms.uPx.value = api.px; let vivas = 0;
    luzV = Math.max(0, luzV - dt * 2.5 / luzD); luz.intensity = api.oculta ? 0 : luzV;
    for (let i = 0; i < T; i++) {
      if (vida[i] <= 0) { col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 0; tam[i] = 0; continue; }
      vida[i] -= dt; vivas++;
      const k = Math.max(0, vida[i] / dura[i]);
      if (i < N) { vel[i * 3 + 1] -= 7 * dt; pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        col[i * 3] = 1.0 * Math.min(1, k * 1.6 + 0.15); col[i * 3 + 1] = 0.74 * k; col[i * 3 + 2] = 0.34 * k * k; if (k < 0.35) tam[i] = Math.max(3.2, tam[i] * (0.94 + 0.06 * k)); }   /* bronce caliente que se enfría; nunca baja de 3 px mientras vive */
      else { col[i * 3] = 1.0 * k; col[i * 3 + 1] = 0.7 * k; col[i * 3 + 2] = 0.3 * k * k; }
    }
    for (let i = 0; i < T; i++) tv[i] = (i < N ? api.modo === 'destello' : api.modo === 'chispas') ? 0 : tam[i];
    geo.attributes.position.needsUpdate = true; geo.attributes.aCol.needsUpdate = true; geo.attributes.aTam.needsUpdate = true;
    api.vivas = vivas; malla.visible = vivas > 0 && !api.oculta;
  }
  return Object.assign(api, { salta, paso });
}
