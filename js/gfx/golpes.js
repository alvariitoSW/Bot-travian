/* AQVILA · LOS GOLPES EN PAREJA (usuario, 22/12: «Sí, primero la lucha»): los movimientos que usa js/gfx/lucha-parejas.js y no estaban en
   js/gfx/movimientos.js: entrar con un paso, el revés, el corte a la pierna, el paso atrás, la espada apartada con el escudo, moverse en guardia
   y tres muertes con peso (a la garganta, al vientre y a la cabeza). Hechos en casa, sin arte de nadie, con la misma receta: cada postura dice
   dónde van la cadera, los pies, el escudo y la mano; los huesos salen de ahí. El pie que pisa no se mueve: el paso va dentro del movimiento.
   llega: el segundo en que el arma (o el escudo) da; hazMovimientos mide hasta dónde alcanza en ese instante (clip.alcance). */
const sv = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);

/* P: hace una postura entera; g: la guardia de este soldado (espada o lanza) */
export function golpes(P, g, lanza) {
  const ABIERTO = { py: -0.15, pz: -0.03, tg: 0.16, ex: 0.52, ey: 1.04, ez: 0.27, efx: 1, efz: 0.2, el: -0.05, mx: -0.42, mz: -0.1 };
  const atras = { pz: -0.06, pg: -0.6, tg: -0.12, tc: 0.1, py: -0.15, ey: 1.08, ez: 0.42 };
  const alza = lanza ? { mx: -0.38, my: 1.48, mz: -0.06, ax: 0.1, ay: -0.02, az: 1, kx: -1, ky: 0.7, kz: -0.7 } : { mx: -0.38, my: 1.48, mz: -0.06, ax: 0.12, ay: -0.08, az: 1, kx: -1, ky: 0.7, kz: -0.7 };
  const bajo = { mx: -0.34, my: 0.96, mz: -0.28, ax: 0.14, ay: 0.02, az: 1, kx: -0.3, ky: 0.1, kz: -1 };
  /* entra con un paso: el pie de delante avanza, el cuerpo va detrás, golpea al pisar y vuelve a su sitio con dos pasos cortos */
  const paso = (carga, da, sigue = {}) => { const F = { py: -0.17, pg: -0.05, tg: 0.4, tc: 0.24, pc: 0.07, ex: 0.24, ez: 0.36, efx: 0.36, cc: 0.05 };
    return { dur: 1.25, llega: 0.5, K: [[0, g], [0.1, P(g, atras, { pz: 0.02, iy: 0.05, iz: 0.32, ip: -0.15 }, carga)], [0.3, P(g, atras, { pz: 0.24, iy: 0.03, iz: 0.7, ip: -0.25, dp: 0.45 }, carga)], [0.38, P(g, atras, { pz: 0.36, py: -0.18, iz: 0.76, ip: 0, dp: 0.75, pg: -0.4, tg: 0 }, carga)],
      [0.5, P(g, F, { pz: 0.58, iz: 0.76, dz: -0.1, dy: 0.04, dp: 0.7, dg: -0.45 }, da)], [0.62, P(g, F, { pz: 0.6, iz: 0.76, dz: 0.1, dp: 0.5, dg: -0.5 }, da, sigue)],
      [0.8, P(g, { pz: 0.42, py: -0.15, iz: 0.76, dz: 0.1, dp: 0.1 })], [0.94, P(g, { pz: 0.24, iz: 0.76, ip: 0.2, dz: -0.24, dp: 0.1 })], [1.1, P(g, { pz: 0.08, iz: 0.42, iy: 0.04, dz: -0.26 })], [1.25, g]] }; };
  const fondo = { pz: 0.2, py: -0.2, pg: -0.05, tg: 0.42, tc: 0.26, pc: 0.08, iz: 0.46, dz: -0.28, dp: 0.75, dg: -0.45, ex: 0.24, ez: 0.36, efx: 0.36, cc: 0.05 };
  const C = {
    entra_alta: paso(alza, { mx: -0.1, my: 1.54, mz: lanza ? 0.4 : 0.52, ax: 0.05, ay: lanza ? 0.01 : 0.06, az: 1, kx: -1, ky: 0.7, kz: -0.3 }, { mz: lanza ? 0.42 : 0.55 }),
    /* por encima del canto del escudo, a la garganta, sin dar el paso */
    garganta: { dur: 1, llega: 0.46, K: [[0, g], [0.3, P(g, atras, { pz: -0.09 }, alza)], [0.46, P(g, fondo, { py: -0.14, mx: -0.08, my: 1.54, mz: lanza ? 0.4 : 0.52, ax: 0.05, ay: lanza ? 0.02 : 0.08, az: 1, kx: -1, ky: 0.7, kz: -0.3 })], [0.6, P(g, fondo, { pz: 0.22, py: -0.14, mx: -0.08, my: 1.54, mz: lanza ? 0.44 : 0.56, ax: 0.05, ay: lanza ? 0.02 : 0.1, az: 1, kx: -1, ky: 0.7, kz: -0.3 })], [0.8, P(g, { pz: 0.05, iz: 0.28 })], [1, g]] },
    entra_baja: paso(bajo, { mx: -0.2, my: 1.06, mz: lanza ? 0.38 : 0.5, ax: 0.12, ay: 0.08, az: 1, kx: -1, ky: -0.6, kz: -0.2 }, { mz: lanza ? 0.4 : 0.54, ay: 0.18 }),
    /* moverse en guardia: el de delante sale y el de detrás lo alcanza; nunca se cruzan los pies */
    acecha: (() => { const L = 0.42, D = 0.72, pie = (f, f0, alto) => { const w = L * sv((f - f0) / 0.42); return [w - L * f, f > f0 && f < f0 + 0.42 ? alto * Math.sin(Math.PI * (f - f0) / 0.42) : 0]; };
      return { dur: D, bucle: 1, zancada: L, F: t => { const f = t / D, [iz, iy] = pie(f, 0.02, 0.055), [dz, dy] = pie(f, 0.5, 0.045), c = Math.sin(Math.PI * 4 * f); return P(g, { iz: g.iz + iz - 0.02, iy, dz: g.dz + dz + 0.12, dy, dp: dy > 0 ? 0.35 : 0.12, py: g.py - 0.02 + 0.012 * c, ey: g.ey + 0.012 * c, my: g.my + 0.014 * c, pa: 0.02 * Math.sin(Math.PI * 2 * f) }); } }; })(),
    /* un amago: el arma asoma y vuelve; el escudo se adelanta un palmo */
    tantea: { dur: 0.7, K: [[0, g], [0.16, P(g, { pz: 0.07, py: -0.16, ez: 0.46, ey: 1.08, tg: 0.05 })], [0.3, P(g, { pz: 0.1, py: -0.16, tg: 0.24, mz: 0.16, my: lanza ? 1.2 : 1.1, ez: 0.4, dp: 0.4 })], [0.46, P(g, { pz: 0.03, mz: 0 })], [0.7, g]] },
    /* el paso atrás: el cuerpo se va antes que los pies y el golpe se queda corto */
    esquiva: { dur: 0.95, K: [[0, g], [0.1, P(g, { pz: -0.16, tc: -0.04, cc: -0.05, dz: -0.42, dy: 0.05, dp: 0.2, ez: 0.44 })], [0.22, P(g, { pz: -0.42, py: -0.16, tc: 0.02, dz: -0.76, dp: 0.1, iz: 0.12, iy: 0.04, ez: 0.42, ey: 1.1 })], [0.36, P(g, { pz: -0.46, py: -0.18, tc: 0.18, dz: -0.76, iz: -0.18 })],
      [0.56, P(g, { pz: -0.32, py: -0.14, dz: -0.76, iz: 0.02, iy: 0.04 })], [0.74, P(g, { pz: -0.14, iz: 0.24, dz: -0.5, dy: 0.04, dp: 0.3 })], [0.95, g]] },
    /* aparta el arma del otro hacia fuera con el escudo y se queda a punto para contestar */
    aparta: { dur: 0.55, K: [[0, g], [0.12, P(g, { pz: 0.02, py: -0.19, pg: -0.5, ex: 0.02, ey: 1.16, ez: 0.5, efx: -0.1, efy: 0.12, cc: 0.12 })], [0.22, P(g, { pz: 0.06, py: -0.18, pg: -0.15, tg: 0.22, ex: 0.4, ey: 1.16, ez: 0.42, efx: 0.75, efy: 0.12, el: -0.12, mz: -0.14 })], [0.36, P(g, { pz: 0.05, ex: 0.34, ez: 0.4, efx: 0.55, mz: -0.16 })], [0.55, g]] },
    /* le ganan el escudo: va a parar de un manotazo, se pasa, y el vientre queda al aire. Por ahí entra el golpe bajo que mata (así la hoja no cruza el escudo) */
    abre: { dur: 0.6, K: [[0, g], [0.22, P(g, ABIERTO)], [0.4, P(g, ABIERTO)], [0.6, g]] },
    /* agachado tras el escudo, aguanta */
    aguanta: { dur: 0.75, K: [[0, g], [0.12, P(g, { py: -0.28, pz: -0.05, tc: 0.3, ex: 0.05, ey: lanza ? 1.06 : 1.0, ez: 0.42, efy: 0.12, cc: 0.3 })], [0.24, P(g, { py: -0.31, pz: -0.12, tc: 0.26, ex: 0.04, ey: lanza ? 1.06 : 0.99, ez: 0.36, efy: 0.18, cc: 0.32 })], [0.5, P(g, { py: -0.24, pz: -0.05, tc: 0.24, cc: 0.18 })], [0.75, g]] },
    /* muerte 1, a la garganta: la cabeza atrás, un paso que no le sostiene, se sienta y queda de espaldas */
    muere1: { dur: 2, sueltaE: 0.42, dejaE: [0.72, -0.5, 0.5], sueltaA: 0.5, dejaA: [-0.75, -0.1, -0.7], K: [[0, g], [0.08, P(g, { pz: -0.07, pc: -0.05, tc: -0.16, cc: -0.42, cg: -0.15, ex: 0.32, ey: 1.0, ez: 0.32, efx: 0.5, mx: -0.44, my: 1.1, mz: 0.06, ay: 0.5, ax: -0.3 })],
      [0.3, P(g, { pz: -0.26, py: -0.17, pc: -0.08, tc: 0.04, cc: -0.1, dz: -0.58, dp: 0.1, ex: 0.4, ey: 0.92, ez: 0.24, efx: 0.8, mx: -0.44, my: 0.98, mz: 0.08, ay: -0.1, ax: -0.3 })],
      [0.6, P(g, { pz: -0.44, py: -0.44, pc: -0.22, tc: 0.2, ta: 0.08, cc: 0.35, dz: -0.58, dp: 0.5, iz: 0.24, ex: 0.46, ey: 0.95, ez: 0.18, efx: 0.9, efy: 0.3, mx: -0.5, my: 0.94, mz: 0.04, ay: -0.3, ax: -0.4 })],
      [0.86, P(g, { pz: -0.66, py: -0.76, pc: -0.62, tc: 0.12, cc: -0.2, dz: -0.42, dp: 0.1, iz: 0.24, ex: 0.52, ey: 1.0, ez: 0.1, efx: 0.8, efy: 0.7, efz: 0.2, mx: -0.6, my: 1.0, mz: 0.02, ay: 0, ax: -0.5 })],
      [1.08, P(g, { pz: -0.72, py: -0.8, pc: -1.38, tc: 0, cc: -1.5, cg: 0.2, dz: -0.34, dp: 0, iz: 0.2, ex: 0.52, ey: 1.32, ez: 0.05, efx: 0.25, efy: 1, efz: 0.1, mx: -0.62, my: 1.3, mz: 0, ay: 0, ax: -0.4 })],
      [1.2, P(g, { pz: -0.72, py: -0.78, pc: -1.34, tc: 0.03, cc: -1.3, cg: 0.3, dz: -0.3, iz: 0.2, ex: 0.54, ey: 1.32, ez: 0.05, efx: 0.2, efy: 1, efz: 0.1, mx: -0.64, my: 1.29, mz: 0, ay: 0, ax: -0.4 })],
      [1.7, P(g, { pz: -0.72, py: -0.81, pc: -1.46, tc: 0, cc: -1.48, cg: 0.55, dz: -0.05, dg: -0.8, dp: -0.7, iz: 0.08, ig: 0.75, ip: -0.7, ex: 0.54, ey: 1.32, ez: 0.05, efx: 0.15, efy: 1, efz: 0.1, mx: -0.64, my: 1.3, mz: 0, ay: 0, ax: -0.4 })],
      [2, P(g, { pz: -0.72, py: -0.81, pc: -1.46, tc: 0, cc: -1.48, cg: 0.6, dz: 0.02, dg: -0.8, dp: -0.8, iz: 0.08, ig: 0.8, ip: -0.8, ex: 0.54, ey: 1.32, ez: 0.05, efx: 0.15, efy: 1, efz: 0.1, mx: -0.64, my: 1.3, mz: 0, ay: 0, ax: -0.4 })]] },
    /* muerte 2, al vientre: se dobla sobre el golpe, clava la rodilla y cae de bruces */
    muere2: { dur: 1.75, sueltaE: 0.5, dejaE: [0.78, 0.1, -0.35], sueltaA: 0.3, dejaA: [-0.85, 0.5, 0.3], K: [[0, P(g, ABIERTO)], [0.1, P(g, { pz: -0.13, py: -0.16, pc: 0.06, tc: 0.5, cc: 0.25, ex: 0.52, ey: 0.98, ez: 0.24, efx: 1, efz: 0.2, mx: -0.4, my: 0.96, mz: 0.08, ay: -0.1 })],
      [0.28, P(g, { pz: -0.15, py: -0.24, pc: 0.12, tc: 0.68, cc: 0.95, dp: 0.5, ex: 0.52, ey: 0.98, ez: 0.18, efx: 1, efz: 0.25, mx: -0.3, my: 1.0, mz: 0.02, ay: -0.5, ax: 0.1 })],
      [0.5, P(g, { pz: -0.08, py: -0.46, pc: 0.08, tc: 0.5, cc: 0.8, dz: -0.5, dp: 1.15, ex: 0.52, ey: 1.0, ez: 0.14, efx: 1, efy: 0.2, mx: -0.34, my: 1.0, mz: -0.02, ay: -0.5, ax: -0.1 })],
      [0.72, P(g, { pz: -0.05, py: -0.5, pc: 0.12, tc: 0.42, ta: 0.08, cc: 0.9, dz: -0.52, dp: 1.2, iz: 0.2, ex: 0.46, ey: 1.0, ez: 0.12, efx: 0.9, efy: 0.3, mx: -0.4, my: 0.98, mz: -0.04, ay: -0.5, ax: -0.2 })],
      [0.98, P(g, { pz: 0.12, py: -0.62, pc: 0.8, tc: 0.35, ta: 0.1, cc: 1.2, dz: -0.58, dp: 1.3, iz: 0.05, ip: 0.6, ix: 0.12, ig: 0.5, ex: 0.5, ey: 1.12, ez: 0.1, efx: 0.5, efy: 0.9, efz: 0.2, mx: -0.46, my: 1.2, mz: 0.1, ay: 0, ax: -0.3 })],
      [1.16, P(g, { pz: 0.22, py: -0.8, pc: 1.42, tc: 0.04, cc: 1.45, cg: 0.4, dz: -0.6, dp: 1.4, iz: -0.2, ip: 1.0, ix: 0.2, ig: 0.7, ex: 0.52, ey: 1.32, ez: 0.05, efx: 0.15, efy: 1, efz: 0.05, mx: -0.5, my: 1.32, mz: 0.2, ay: 0, ax: -0.3 })],
      [1.75, P(g, { pz: 0.22, py: -0.81, pc: 1.47, tc: 0, cc: 1.48, cg: 0.7, dz: -0.64, dp: 1.45, iz: -0.26, ip: 1.1, ix: 0.2, ig: 0.7, ex: 0.52, ey: 1.32, ez: 0.05, efx: 0.12, efy: 1, efz: 0.05, mx: -0.5, my: 1.32, mz: 0.2, ay: 0, ax: -0.3 })]] },
    /* muerte 3, a la cabeza: el golpe le vuelve la cara, gira sobre sí y se desploma sobre el costado derecho */
    muere3: { dur: 1.9, sueltaE: 0.24, dejaE: [0.62, 0.35, 0.3], sueltaA: 0.4, dejaA: [-0.55, 0.75, -0.9], K: [[0, P(g, ABIERTO)], [0.09, P(g, { px: -0.05, pz: -0.05, ta: 0.24, tg: -0.35, cg: -0.8, cc: -0.05, ex: 0.52, ey: 1.0, ez: 0.22, efx: 1, efz: 0.2, mx: -0.46, my: 1.0, mz: 0.04, ay: 0, ax: -0.3 })],
      [0.32, P(g, { px: -0.16, pz: -0.12, py: -0.24, pg: -0.7, pa: 0.12, ta: 0.3, tg: -0.35, tc: 0.25, cg: -1.0, cc: 0.4, dx: -0.2, dz: -0.36, dp: 0.2, ex: 0.5, ey: 0.96, ez: 0.18, efx: 1, efz: 0.25, mx: -0.44, my: 0.96, mz: 0, ay: -0.3, ax: -0.4 })],
      [0.66, P(g, { px: -0.3, pz: -0.16, py: -0.5, pg: -0.8, pa: 0.4, ta: 0.3, tg: -0.2, tc: 0.3, cg: -0.8, cc: 0.5, dx: -0.2, dz: -0.36, dp: 0.8, ex: 0.44, ey: 1.06, ez: 0.2, efx: 0.8, efy: 0.5, mx: -0.5, my: 1.0, mz: 0.1, ay: -0.1, ax: -0.4 })],
      [0.98, P(g, { px: -0.52, pz: -0.16, py: -0.76, pg: -0.12, pa: 1.42, ta: 0.05, tg: 0, tc: 0.2, cg: -0.4, cc: 0.3, ix: 0.02, iz: 0.24, ip: 0.2, dx: -0.02, dz: -0.2, dp: 0.7, ex: 0.42, ey: 1.24, ez: 0.36, efx: 0.5, efy: 0.7, efz: 0.5, mx: -0.3, my: 1.28, mz: 0.4, ay: 0, ax: -0.2 })],
      [1.12, P(g, { px: -0.52, pz: -0.16, py: -0.77, pg: -0.08, pa: 1.46, ta: 0.04, tc: 0.2, cg: -0.4, cc: 0.3, ix: 0.04, iz: 0.24, ip: 0.2, dx: 0, dz: -0.18, dp: 0.7, ex: 0.42, ey: 1.26, ez: 0.4, efx: 0.3, efy: 0.9, efz: 0.4, mx: -0.3, my: 1.3, mz: 0.42, ay: 0, ax: -0.2 })],
      [1.9, P(g, { px: -0.54, pz: -0.16, py: -0.8, pg: 0, pa: 1.54, ta: 0, tc: 0.25, cg: -0.5, cc: 0.35, ix: 0.12, iz: 0.2, ip: 0.3, dx: 0.1, dz: -0.18, dp: 0.7, ex: 0.42, ey: 1.3, ez: 0.42, efx: 0.15, efy: 1, efz: 0.2, mx: -0.3, my: 1.32, mz: 0.42, ay: 0, ax: -0.2 })]] }
  };
  /* con espada: el revés (de dentro afuera, por encima del escudo) y el corte a la pierna; con lanza: dos lanzadas seguidas */
  if (!lanza) {
    C.reves = { dur: 1.05, llega: 0.46, K: [[0, g], [0.3, P(g, atras, { pg: -0.2, tg: 0.5, mx: 0.12, my: 1.52, mz: 0.16, ax: 0.9, ay: 0.45, az: -0.25, kx: -0.6, ky: 0.5, kz: 0.9, ex: 0.3, ey: 0.98, ez: 0.36 })], [0.4, P(g, fondo, { pz: 0.12, iz: 0.38, iy: 0.03, tg: 0.42, mx: -0.02, my: 1.52, mz: 0.42, ax: 0.6, ay: 0.12, az: 0.8, kx: -1, ky: 0.2, kz: 0.3 })],
      [0.46, P(g, fondo, { tg: 0.24, mx: -0.2, my: 1.48, mz: 0.5, ax: 0.05, ay: 0, az: 1, kx: -1, ky: 0, kz: 0 })], [0.58, P(g, fondo, { pz: 0.21, tg: -0.12, mx: -0.52, my: 1.36, mz: 0.3, ax: -0.85, ay: 0.05, az: 0.5, kx: -0.8, ky: -0.3, kz: -0.4 })], [0.8, P(g, { pz: 0.05, mx: -0.46, my: 1.12, mz: 0.08, ax: -0.3 })], [1.05, g]] };
    C.corte_pierna = { dur: 1.05, llega: 0.47, K: [[0, g], [0.29, P(g, atras, { py: -0.24, mx: -0.52, my: 1.24, mz: -0.1, ax: -0.5, ay: 0.7, az: 0.3, kx: -1, ky: 0.1, kz: -0.3 })], [0.47, P(g, fondo, { py: -0.33, tc: 0.44, pc: 0.16, cc: 0.1, mx: -0.22, my: 0.98, mz: 0.42, ax: 0.15, ay: -0.42, az: 1, kx: -1, ky: 0, kz: 0 })],
      [0.6, P(g, fondo, { py: -0.32, tc: 0.42, pc: 0.16, mx: 0.02, my: 0.94, mz: 0.36, ax: 0.8, ay: -0.35, az: 0.6, kx: -1, ky: 0, kz: 0.1 })], [0.82, P(g, { pz: 0.06, py: -0.18 })], [1.05, g]] };
  } else {
    const D = { mx: -0.1, my: 1.46, mz: 0.4, ax: 0.06, ay: -0.12, az: 1, kx: -1, ky: 0.7, kz: -0.3 };
    C.doble = { dur: 1.3, llega: 0.8, K: [[0, g], [0.26, P(g, atras, alza)], [0.38, P(g, fondo, { pz: 0.12, iz: 0.36, py: -0.15 }, D, { mz: 0.26 })], [0.6, P(g, { pz: 0.06, iz: 0.36, dp: 0.3, pg: -0.45 }, alza, { mz: -0.1 })], [0.8, P(g, fondo, { py: -0.16, pz: 0.24 }, D)], [0.92, P(g, fondo, { py: -0.16, pz: 0.25 }, D, { mz: 0.43 })], [1.1, P(g, { pz: 0.05, iz: 0.3 })], [1.3, g]] };
  }
  return C;
}
/* desliza: el asta corre por la mano izquierda, que apenas se mueve.
   Con la sarisa, a dos manos: recoge, da a fondo con un paso corto y vuelve. Baja, al vientre o a la pierna; alta, a la cara */
export function picas(P, g) {
  const atras = { pz: -0.1, py: -0.12, pg: -0.45, tc: 0.08, mz: -0.34 }, fondo = { pz: 0.2, py: -0.18, pg: -0.12, tc: 0.3, pc: 0.06, iz: 0.46, dp: 0.7, cc: 0.05 };
  const da = (a, l) => ({ dur: 1.15, llega: 0.46, desliza: 1, K: [[0, g], [0.29, P(g, atras, a)], [0.46, P(g, fondo, l, { mz: 0.2 })], [0.58, P(g, fondo, l, { pz: 0.23, mz: 0.23 })], [0.88, P(g, { pz: 0.04, iz: 0.28, mz: -0.18 })], [1.15, g]] });
  return { pica_baja: da({ my: 1.04 }, { my: 1.06, ay: -0.06 }), pica_alta: da({ my: 1.12, ay: 0.06 }, { my: 1.24, ay: 0.07 }) };
}
/* cuándo da cada golpe de los que ya estaban en movimientos.js */
export const LLEGA = { estoca_alta: 0.46, estoca_baja: 0.46, tajo: 0.46, escudazo: 0.35 };
export const CON_ESCUDO = new Set(['escudazo']);
