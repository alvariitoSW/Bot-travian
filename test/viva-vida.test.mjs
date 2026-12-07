/* AQVILA — VIVA-3 · LA VIDA DE LOS HOMBRES (gobierno/maquetas/muro/vida.js), en Node y sin navegador.
   node test/viva-vida.test.mjs
   Tres semillas de la batalla larga (js/batalla/viva.js, bot sensato), a 30 cuadros/s; vida.js se llama cada cuadro como en la escena.
   · CA14: los de las tres primeras filas o a ≤ 15 m de tu hombre (la cámara del hombro), en 10 s de marcha (antes del choque) y 10 s de empuje
     (desde 15 s después): cada uno mueve cabeza o tronco ≥ 3° en cada tramo de 2 s; y dos vecinos nunca empiezan su gesto a la vez (< 0,2 s).
   · CA15: trabada la columna, con su frente ganando suelo ≥ 0,6 s, las filas 1+ llevan el tronco ≥ 8° adelante; perdiéndolo, ≤ 2°.
   · CA12: cada herido se dobla atrás ≥ 15° y sus vecinos de fila se encogen (≥ 6°) y giran la cabeza hacia él (≥ 0,3 rad).
     VIVA-4: el herido se dobla ≥ 30° y da medio paso atrás (≥ 0,25 m); sus vecinos, además, se apartan de él (≥ 0,08 m).
   · Crisis: las tres últimas filas del ala que cede miran atrás (cabeza ≥ 0,5 rad).
   · CA16 (semillas 1 y 3, batalla entera): ≥ 3 formas de caer (lanzas.js formaCaida, la que usa soldados.js); 100 % de los caídos en el suelo al
     final, donde cayeron (≤ 1 cm; que no se mueven en ningún paso lo mide test/viva-golpes.test.mjs, CA34); ≥ 1 lanza suelta por cada 2 caídos,
     a ≤ 0,8 m de su caído, y quietas: 0 cm de deriva desde que se tienden hasta el final. */
import { crearBatallaViva } from '../js/batalla/viva.js';
import { crearVida } from '../gobierno/maquetas/muro/vida.js';
import { crearLanzas, formaCaida } from '../gobierno/maquetas/muro/lanzas.js';

const DT = 1 / 30, G = 180 / Math.PI, SEMILLAS = [1, 3, 5];
const filas = [], filas16 = [];
let mal = 0, mal16 = 0;
for (const semilla of SEMILLAS) {
  const V = crearBatallaViva({ semilla, bot: 'sensato' }), B = V.B, VI = crearVida();
  const reg = new Map();             /* id → [[t, tr, cy, cx]] */
  const inicios = new Map();         /* id → [t de cada gesto] */
  const heridos = [];                /* { id, t, vecinos: [ids] } */
  const ola = { gana: [], pierde: [] }, crisisCy = [];
  let tChoque = null, aLaVez = 0; const CRI = { a: null, b: null }, CRIFIN = { a: -9, b: -9 };   /* VIVA-7: la crisis viva, del diario (crisis inicio → crisisFin), como escena.js; al acabar, 1 s para recomponerse (como al empezar) */
  const LZ = crearLanzas(), foto = new Map();   /* CA16: cada lanza tal como se tendió */
  for (let i = 0; i < Math.round(240 / DT) && V.fase !== 'fin'; i++) {
    const ev = V.paso(DT);
    for (const e of ev) { VI.evento(e, B.t); if (e.tipo === 'herido') { const h = B.porId(e.id); if (h && h.vivo && !h.huye) heridos.push({ id: e.id, t: B.t, h, vecinos: B.hombres.filter(o => o.vivo && !o.huye && o.bloque === h.bloque && o.fila === h.fila && Math.abs(o.col - h.col) === 1).map(o => o.id) }); } if (e.tipo === 'choque' && tChoque == null) tChoque = B.t; if (e.tipo === 'crisis' && e.fase === 'inicio') CRI[e.bando] = e; else if (e.tipo === 'crisisFin') { CRI[e.bando] = null; CRIFIN[e.bando] = B.t; } }
    if (tChoque == null && V.diario.some(d => d.tipo === 'choque')) tChoque = V.diario.find(d => d.tipo === 'choque').t;
    const ctx = { crisis: { a: null, b: null } };
    for (const s of ['a', 'b']) { const c = CRI[s], h0 = B.hombres.find(h => h.bando === s), bl = h0 && h0.bloque; if (c && bl && !bl.roto) ctx.crisis[s] = c.lado; }
    VI.paso(B.hombres, B.t, DT, ctx);
    for (const h of B.hombres) if (!h.vivo && h.muerto && !h.fuera && !LZ.tiene(h.id) && B.t - h.muerto.t > 1.2) { const l = LZ.pon(h); if (l) foto.set(h.id, [l.x, l.z, l.giro]); }   /* al llegar al suelo (como soldados.js) */
    const yo = B.tu.hombre();
    for (const h of B.hombres) {
      if (!h.vivo || h.huye || h.fuera) continue; const o = VI.de(h.id), inf = VI.info(h.id);
      if (!reg.has(h.id)) reg.set(h.id, []); reg.get(h.id).push([B.t, o.tr, o.cy, o.cx, h.fila, yo ? Math.hypot(h.x - yo.x, h.z - yo.z) : 99, o.pa || 0, o.pl || 0]);
      const L = inicios.get(h.id) || (inicios.set(h.id, []), inicios.get(h.id)); if (inf && inf.g0 > -1 && L[L.length - 1] !== inf.g0) { L.push(inf.g0);
        /* vecinos a la vez: los vecinos de AHORA (misma fila y columna de al lado, o misma columna y fila de al lado) que empezaron hace < 0,2 s */
        for (const o of B.hombres) if (o !== h && o.vivo && !o.huye && o.bloque === h.bloque && Math.abs(o.fila - h.fila) + Math.abs(o.col - h.col) === 1) { const io = VI.info(o.id); if (io && Math.abs(io.g0 - inf.g0) < 0.2) aLaVez++; } }
      /* CA15 */
      const C = h.bloque && VI.columna(h.bloque, h.col), libre = inf && !inf.rea.length && !ctx.crisis[h.bando] && B.t - CRIFIN[h.bando] > 1;
      if (C && libre && h.fila >= 1 && B.t - C.desde >= 0.6) { if (C.estado === 'gana') ola.gana.push(o.tr * G); else if (C.estado === 'pierde') ola.pierde.push(o.tr * G); }
      /* crisis: últimas tres filas del ala que cede, pasado 1 s */
      const cri = ctx.crisis[h.bando], N = h.bloque.frente, lado = (h.bando === 'a' ? h.col >= N / 2 : h.col < N / 2) ? 'der' : 'izq';
      if (cri && lado === cri && h.fila >= h.bloque.filas - 3) { const c = CRI[h.bando]; if (B.t - c.t > 1) crisisCy.push(Math.abs(o.cy)); }
    }
  }
  /* CA14: tramos de 2 s en 10 s de marcha y 10 s de empuje */
  const tramos = tChoque == null ? [] : [[Math.max(1, tChoque - 11), tChoque - 1, 'marcha'], [tChoque + 15, tChoque + 25, 'empuje']];
  let quietos = 0, mirados = 0, peor = 99;
  for (const [t0, t1, nom] of tramos) for (const [id, R] of reg) {
    const en = R.filter(r => r[0] >= t0 && r[0] < t1); if (en.length < (t1 - t0) / DT * 0.95) continue;   /* vivo todo el tramo */
    if (!en.every(r => r[4] <= 2 || r[5] <= 15)) continue; mirados++;
    for (let a = t0; a + 2 <= t1 + 1e-6; a += 0.5) { const w = en.filter(r => r[0] >= a && r[0] < a + 2); let m = 0;
      for (const k of [1, 2, 3]) { const v = w.map(r => r[k]); m = Math.max(m, (Math.max(...v) - Math.min(...v)) * G); }
      peor = Math.min(peor, m); if (m < 3) quietos++; }
  }
  /* CA12: el herido y sus vecinos (los que eran sus vecinos de fila al herirle) */
  let hOk = 0, vOk = 0, vTot = 0;
  let hTot = 0;
  for (const H of heridos) { const R = reg.get(H.id) || [], w = R.filter(r => r[0] >= H.t && r[0] < H.t + 0.5); if (w.length >= 0.4 / DT) { hTot++; if (Math.min(...w.map(r => r[1])) * G <= -30 && Math.max(...w.map(r => r[6])) >= 0.25) hOk++; else if (process.env.DEPURA) console.log("herido", semilla, H.id, H.t.toFixed(2), (Math.min(...w.map(r => r[1])) * G).toFixed(1), Math.max(...w.map(r => r[6])).toFixed(2)); }   /* vivo y en pie 0,4 s después */
    for (const vid of H.vecinos) { if (heridos.some(o => o.id === vid && Math.abs(o.t - H.t) < 0.8)) continue;   /* herido él también: manda su golpe */
      const wv = (reg.get(vid) || []).filter(r => r[0] >= H.t && r[0] < H.t + 0.7); if (wv.length < 0.6 / DT) continue; vTot++;
      if (Math.max(...wv.map(r => r[1])) * G >= 6 && Math.max(...wv.map(r => Math.abs(r[2]))) >= 0.3 && Math.max(...wv.map(r => Math.abs(r[7]))) >= 0.08) vOk++; else if (process.env.DEPURA) console.log(semilla, H.id, vid, H.t.toFixed(2), Math.max(...wv.map(r => r[1])) * G, Math.max(...wv.map(r => Math.abs(r[2]))), JSON.stringify(VI.info(vid))); } }
  /* CA16 */
  if (semilla !== 5) {
    const caidos = B.hombres.filter(h => !h.vivo && h.muerto && !h.fuera), formas = new Set(caidos.map(h => formaCaida(h.semilla)));
    const enSuelo = caidos.filter(h => Math.hypot(h.x - h.muerto.x, h.z - h.muerto.z) <= 0.01).length;
    for (const h of caidos) if (!LZ.tiene(h.id)) { const l = LZ.pon(h); if (l) foto.set(h.id, [l.x, l.z, l.giro]); }   /* los que cayeron en el último segundo */
    const L = LZ.lista(); let deriva = 0, lejos = 0;
    for (const l of L) { const f = foto.get(l.id), h = B.porId(l.id); deriva = Math.max(deriva, Math.hypot(l.x - f[0], l.z - f[1]) * 100, Math.abs(l.giro - f[2]) * 100); if (Math.hypot(l.x - h.muerto.x, l.z - h.muerto.z) > 0.8 + 1e-9) lejos++; }
    const ok16 = formas.size >= 3 && caidos.length > 0 && enSuelo === caidos.length && L.length * 2 >= caidos.length && deriva === 0 && lejos === 0;
    if (!ok16) mal16++;
    filas16.push({ semilla, fin: V.fase, caídos: caidos.length, formas: formas.size, 'en el suelo %': caidos.length ? Math.round(100 * enSuelo / caidos.length) : null, lanzas: L.length, 'lanzas por caído': caidos.length ? +(L.length / caidos.length).toFixed(2) : null, 'a > 0,8 m': lejos, 'deriva cm': deriva });
  }
  const gMin = ola.gana.length ? Math.min(...ola.gana) : null, pMax = ola.pierde.length ? Math.max(...ola.pierde) : null, criMed = crisisCy.length ? crisisCy.filter(c => c >= 0.5).length / crisisCy.length : null;
  const ok = tramos.length === 2 && quietos === 0 && aLaVez === 0 && (gMin == null || gMin >= 8) && (pMax == null || pMax <= 2) && ola.gana.length > 0 && heridos.length > 0 && hOk === hTot && vOk === vTot && (criMed == null || criMed >= 0.9);
  if (!ok) mal++;
  filas.push({ semilla, choque: tChoque && +tChoque.toFixed(1), mirados, 'tramos<3°': quietos, 'peor°': +peor.toFixed(1), 'a la vez': aLaVez, 'gana min°': gMin && +gMin.toFixed(1), 'muestras gana': ola.gana.length, 'pierde max°': pMax && +pMax.toFixed(1), 'muestras pierde': ola.pierde.length, heridos: hOk + '/' + hTot + ' se doblan', vecinos: vOk + '/' + vTot, 'crisis ≥0,5 rad': criMed == null ? '—' : Math.round(criMed * 100) + '%', ok: ok ? 'sí' : 'NO' });
}
console.table(filas);
console.log(mal ? `NO APTO · VIVA-3 (CA12, CA14, CA15): ${mal} semilla(s) fallan` : 'APTO · VIVA-3 (CA12, CA14, CA15)');
console.table(filas16);
console.log(mal16 ? `NO APTO · VIVA-3 (CA16): ${mal16} semilla(s) fallan` : 'APTO · VIVA-3 (CA16: formas de caer, caídos en el suelo, lanzas sueltas quietas)');
process.exit(mal || mal16 ? 1 : 0);
