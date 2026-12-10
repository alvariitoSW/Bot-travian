/* JZ-WIN — cuánto más lenta es esta máquina que la de la nube, para las pruebas de coste (ms por paso).
   Una vuelta de referencia fija, en JavaScript puro y SIN código del juego (si el motor empeora, la referencia no se entera):
   cuentas de coma flotante sobre arrays y objetos, como las de la física. Vale la mejor de varias tandas.
   factor = vuelta medida aquí / vuelta en la nube, nunca menos de 1 (en la nube, o en algo más rápido, los topes no cambian)
   ni más de TOPE (una máquina muy cargada no excusa un motor el doble de lento).
   Uso en una prueba:  const F = factorMaquina();  assert.ok(ms < 1.3 * F, ...)
   Para ver la cifra:  node test/velocidad-maquina.mjs
   REF_NUBE_MS: estimada el 10/12/2026 desde el portátil Windows (i5-7200U: vuelta 4,2–4,7 ms), que en LP7 iba ~1,35 veces más
   lento que la nube (nube 1,0–1,2 ms; aquí 1,46–1,52). Pendiente: medirla en la nube con este guion y poner aquí su cifra
   (si la nube da más que esto, allí el factor sigue siendo 1: no se afloja nada). */
export const REF_NUBE_MS = 3.3, TOPE = 2.5;

function vuelta() {
  const N = 4000, x = new Float64Array(N), z = new Float64Array(N), cuerpos = [];
  for (let i = 0; i < N; i++) { x[i] = (i % 63) * 0.71; z[i] = Math.floor(i / 63) * 0.93; }
  for (let i = 0; i < 600; i++) cuerpos.push({ x: x[i], z: z[i], vx: 0, vz: 0, r: 0.25 + (i % 7) * 0.01 });
  let s = 0;
  for (let paso = 0; paso < 6; paso++) {
    for (let i = 0; i < cuerpos.length; i++) {
      const a = cuerpos[i];
      for (let j = i + 1; j < Math.min(cuerpos.length, i + 40); j++) {
        const b = cuerpos[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1e-6, m = a.r + b.r;
        if (d < m * 3) { const e = (m * 3 - d) / d * 0.01; a.vx -= dx * e; a.vz -= dz * e; b.vx += dx * e; b.vz += dz * e; }
      }
    }
    for (const c of cuerpos) { c.x += c.vx; c.z += c.vz; c.vx *= 0.9; c.vz *= 0.9; s += Math.sin(c.x) * Math.cos(c.z); }
  }
  return s;
}

/* se mide de nuevo en cada llamada (~50 ms), justo antes de la prueba: el portátil cambia de velocidad de un minuto a otro
   (el 10/12 la misma prueba dio 1,48 y 0,50 ms en dos pasadas seguidas) */
export function msReferencia() {
  let mejor = Infinity, basura = 0;
  for (let t = 0; t < 2; t++) basura += vuelta();   // calentar
  for (let t = 0; t < 7; t++) { const a = performance.now(); basura += vuelta(); mejor = Math.min(mejor, performance.now() - a); }
  globalThis.__basuraRef = basura;
  return mejor;
}
export function factorMaquina() { return Math.min(TOPE, Math.max(1, msReferencia() / REF_NUBE_MS)); }

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  const ms = msReferencia();
  console.log(`vuelta de referencia ${ms.toFixed(3)} ms · nube ${REF_NUBE_MS} ms · factor ${factorMaquina().toFixed(2)} (tope ${TOPE})`);
}
