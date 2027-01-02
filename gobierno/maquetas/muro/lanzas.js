/* AQVILA · VIVA-3 · CA16 · LA LANZA SUELTA DEL CAÍDO (módulo puro: sin THREE ni pantalla; corre en Node).
   Al llegar al suelo el caído suelta la lanza (soldados.js la oculta en su mano). Aquí se decide si deja una lanza tendida a su lado y dónde:
   · casi todos la dejan (≈ 9 de cada 10, por su semilla); el resto la perdió al caer.
   · si se sabe dónde estaba la lanza al soltarse (regatón y punta, en el mundo), se tiende ahí: su punto medio, a ras de suelo, en su dirección.
   · si no (Node, o el caído no se pintó), a su derecha (la mano de la lanza), un poco hacia atrás (su lado: no bajo los pies del frente), a lo largo
     de su caída, con un giro propio.
   · nunca a más de 0,8 m del cuerpo (se acerca si hace falta). Una vez puesta, no se mueve (D18): la registra crearLanzas y no la recalcula.
   Las cifras son licencia de juego (VIVA-3). Arte propio (asta y punta, sin licencia que citar). */

export const LANZA = { deja: 0.9, largo: 2.4, lejos: 0.8, lado: [0.3, 0.55], atras: [0.05, 0.3], giro: 0.45 };

const azar = (s, k) => { let x = Math.sin((s * 1000 + 17) * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

/* la forma de caer (caer1–3), la misma regla que soldados.js */
export const formaCaida = semilla => 'caer' + (1 + Math.floor(semilla * 2.999));

/* caido: { id, semilla, muerto: { x, z, dx, dz, yaw } } y, si se sabe, el cuerpo pintado (cx, cz). lz: { regaton: [x,y,z], punta: [x,y,z] } o null.
   → null (no deja lanza) o { x, z, giro } (giro: ángulo del asta en el plano, desde +x hacia +z) */
export function lanzaSuelta(caido, lz = null, cuerpo = null, K = LANZA) {
  const s = caido.semilla ?? 0.5, m = caido.muerto; if (!m) return null;
  if (azar(s, 61) >= K.deja) return null;
  const cx = cuerpo ? cuerpo[0] : m.x, cz = cuerpo ? cuerpo[1] : m.z;
  let x, z, giro;
  if (lz && lz.regaton && lz.punta) {
    x = (lz.regaton[0] + lz.punta[0]) / 2; z = (lz.regaton[2] + lz.punta[2]) / 2;
    const ex = lz.punta[0] - lz.regaton[0], ez = lz.punta[2] - lz.regaton[2];
    giro = Math.hypot(ex, ez) > 0.2 ? Math.atan2(ez, ex) : Math.atan2(m.dz || 0, m.dx || 1) + (azar(s, 62) - 0.5) * 2 * K.giro;
  } else {
    let dx = m.dx, dz = m.dz; if (!Number.isFinite(dx) || Math.hypot(dx, dz) < 1e-6) { dx = Math.cos(m.yaw || 0); dz = Math.sin(m.yaw || 0); }
    const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
    const ld = K.lado[0] + (K.lado[1] - K.lado[0]) * azar(s, 63), at = K.atras[0] + (K.atras[1] - K.atras[0]) * azar(s, 64), lr = azar(s, 65) < 0.8 ? 1 : -1;
    /* (dx, dz) es hacia donde cae; su derecha, (−dz, dx) girado según el lado; «atrás», contra la caída si cae hacia los suyos no importa: a ras del cuerpo */
    x = cx + (-dz) * ld * lr - dx * at; z = cz + dx * ld * lr - dz * at;
    giro = Math.atan2(dz, dx) + (azar(s, 62) - 0.5) * 2 * K.giro;
  }
  const d = Math.hypot(x - cx, z - cz); if (d > K.lejos) { const k = K.lejos / d; x = cx + (x - cx) * k; z = cz + (z - cz) * k; }
  return { x, z, giro };
}

/* registro: cada caído, una vez; después no se toca. → { pon(caido, lz, cuerpo, y), lista, limpia } */
export function crearLanzas(K = LANZA) {
  const M = new Map();
  return {
    pon(caido, lz = null, cuerpo = null, y = 0) { if (M.has(caido.id)) return M.get(caido.id); const r = lanzaSuelta(caido, lz, cuerpo, K); M.set(caido.id, r && { ...r, y, id: caido.id }); return M.get(caido.id); },
    tiene: id => M.has(id),
    lista: () => [...M.values()].filter(Boolean),
    limpia: () => M.clear()
  };
}
