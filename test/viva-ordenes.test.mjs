/* AQVILA — VIVA-4 · «Tu voz mueve hombres» (CA18, CA19, CA20 y la causa de la derrota), sin pantalla.
   node test/viva-ordenes.test.mjs
   CA18: la orden se dice a ≤ 0,3 s, el muro contesta («¡Hou!» y su gesto) del todo a ≤ 1,0 s, en OLA DE ATRÁS ADELANTE (la última fila primero),
         y el texto dura ≤ 2 s y va abajo (fuera del tercio central de 844×390). La ola se mide en los cuerpos (vida.js): el pico del escudo de cada hombre.
   CA19: «¡Empujad!» con el muro sin agotar gana ≥ 0,5 m en ≤ 5 s en ≥ 4 de 5 semillas; después jadean 8–15 s, empujando menos, y se oye (voz de cansancio).
   CA20: la arenga es UNA frase, ≤ 4 s, con su voz grabada; el muro contesta y alza los escudos.
   Pase de VIVA-2: la derrota trae UNA línea de causa sacada del diario (bot pasivo: «No mandaste avanzar…»). */
import { fileURLToPath } from 'node:url';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { crearBatallaViva, VIVA, causaDerrota } from '../js/batalla/viva.js';
import { crearVida } from '../gobierno/maquetas/muro/vida.js';

const DT = 1 / 30, RAIZ = fileURLToPath(new URL('../', import.meta.url));
let bien = 0, mal = 0;
const ok = (c, txt) => { if (c) bien++; else mal++; console.log((c ? 'bien ' : 'MAL  ') + txt); };
const f2 = x => (Math.round(x * 100) / 100).toFixed(2).replace('.', ',');
const durMp3 = f => { try { return +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString(); } catch (e) { return null; } };

/* ---------- CA18 · la respuesta a la orden ---------- */
{
  const T = VIVA.orden;
  const V = crearBatallaViva({ semilla: 1 }), B = V.B, VI = crearVida();
  for (let i = 0; i < 30; i++) { V.paso(DT); VI.paso(B.hombres, B.t, DT); }
  const e = V.orden('avanzad'), t0 = B.t; VI.orden(t0, 'a', e.tiempos);
  const mios = B.hombres.filter(h => h.bando === 'a'), pico = new Map(), max = new Map();
  for (let i = 0; i < 45; i++) { V.paso(DT); VI.paso(B.hombres, B.t, DT);
    for (const h of mios) { const es = VI.de(h.id).es; if (es > (max.get(h.id) ?? -9)) { max.set(h.id, es); pico.set(h.id, B.t - t0); } } }
  const porFila = []; for (let f = 0; f < 8; f++) { const L = mios.filter(h => h.fila === f).map(h => pico.get(h.id)).sort((a, b) => a - b); porFila[f] = L[L.length >> 1]; }
  const ola = porFila.every((x, f) => f === 0 || x < porFila[f - 1]);   /* la fila de atrás (7) llega antes que la de delante (0) */
  const alzan = mios.filter(h => max.get(h.id) >= 0.3).length;
  const completa = Math.max(T.hou, ...porFila);
  console.log('   CA18: voz a ' + f2(T.voz) + ' s · «¡Hou!» a ' + f2(T.hou) + ' s · pico del escudo por fila (7→0): ' + porFila.slice().reverse().map(f2).join(' · ') + ' s · alzan ' + alzan + '/' + mios.length + ' · texto ' + f2(T.texto) + ' s');
  ok(e.ok && e.texto === '¡Avanzad!' && e.respuesta === '¡Hou!' && e.voz === 'viva-avanzad', 'CA18. la orden sale escrita, con su voz y la respuesta del muro');
  ok(T.voz <= 0.3, 'CA18. la voz suena a ≤ 0,3 s del toque');
  ok(ola && completa <= 1.0 && alzan >= 0.9 * mios.length, 'CA18. el muro contesta en ola de atrás adelante y del todo a ≤ 1,0 s (' + f2(completa) + ' s)');
  ok(T.texto <= 2, 'CA18. el texto dura ≤ 2 s');
  const css = readFileSync(RAIZ + 'gobierno/maquetas/muro/index.html', 'utf8'), m = css.match(/\.voz\{position:fixed;[^}]*bottom:max\((\d+)px[^}]*font:700 (\d+)px/);
  const arriba = m ? 390 - +m[1] - 2.6 * +m[2] : 0;   /* dos líneas como mucho (la arenga) */
  ok(!!m && arriba > 260, 'CA18. el texto va abajo: su borde alto a ' + Math.round(arriba) + ' px de 390 (el tercio central acaba en 260)');
  ok(['avanzad', 'empujad', 'aguantad'].every(n => existsSync(RAIZ + 'assets/voces/viva-' + n + '.mp3')), 'CA18. hay voz grabada para las tres órdenes (assets/voces/viva-*.mp3)');
}

/* ---------- CA19 · ¡Empujad! gana suelo; luego jadean ---------- */
{
  const filas = [];
  for (const sem of [1, 2, 3, 4, 5]) {
    const V = crearBatallaViva({ semilla: sem }), B = V.B, bA = B.bloque('a');
    let tE = null, f0 = 0, gana5 = null, jad0 = null, jad1 = null, kJ = [], kE = [], kM = [], al = null;
    for (let i = 0; i < Math.round(160 / DT); i++) {
      if (i === 30) V.orden('avanzad');
      const st = V.estado();
      if (tE == null && st.tChoque != null && B.t >= st.tChoque + 6) { al = st.a.aliento; V.orden('empujad'); tE = B.t; f0 = bA.terreno; }
      V.paso(DT);
      const k = bA.cols.reduce((x, c) => x + (c.kViva || 0), 0) / 8, m = V.estado().a.modo;
      if (st.tChoque != null && tE == null) kM.push(k);
      if (m === 'empuja') kE.push(k);
      if (tE != null && gana5 == null && B.t - tE >= 5) gana5 = bA.terreno - f0;
      if (m === 'jadea' && jad0 == null) jad0 = B.t; if (jad0 != null && jad1 == null && m !== 'jadea') jad1 = B.t;
      if (m === 'jadea') kJ.push(k);
      if (jad1 != null || V.fase === 'fin') break;
    }
    const med = L => L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0;
    filas.push({ sem, al, gana5, jadeo: jad1 != null && jad0 != null ? jad1 - jad0 : null, kM: med(kM), kE: med(kE), kJ: med(kJ) });
  }
  for (const r of filas) console.log('   CA19 s' + r.sem + ': aliento al empujar ' + f2(r.al) + ' · gana ' + f2(r.gana5) + ' m en 5 s · jadean ' + (r.jadeo == null ? '—' : f2(r.jadeo)) + ' s · ímpetu marcha ' + f2(r.kM) + ' / empuje ' + f2(r.kE) + ' / jadeo ' + f2(r.kJ));
  ok(filas.filter(r => r.al > 0.6 && r.gana5 >= 0.5).length >= 4, 'CA19. «¡Empujad!» sin agotar gana ≥ 0,5 m en ≤ 5 s en ≥ 4 de 5 semillas');
  ok(filas.every(r => r.jadeo != null && r.jadeo >= 8 && r.jadeo <= 15), 'CA19. después jadean 8–15 s (VIVA.jadeo.dura = ' + VIVA.jadeo.dura + ')');
  ok(filas.every(r => r.kJ < r.kM && r.kJ < r.kE), 'CA19. jadeando empujan menos que marchando y que empujando');
  const esc = readFileSync(RAIZ + 'gobierno/maquetas/muro/escena.js', 'utf8');
  ok(/JADEO = \['cansancio-56'/.test(esc) && [56, 57, 58, 59].every(n => existsSync(RAIZ + 'assets/voces/cansancio-' + n + '.mp3')), 'CA19. se oye jadear (la escena dice assets/voces/cansancio-56..59 mientras jadean)');
}

/* ---------- CA20 · la arenga ---------- */
{
  const A = VIVA.arengaFrase, mp3 = RAIZ + 'assets/voces/' + A.voz + '.mp3', d = durMp3(mp3);
  const frases = (A.texto.match(/¡[^!]*!/g) || []).length;
  console.log('   CA20: «' + A.texto + '» · voz ' + (d == null ? '—' : f2(d)) + ' s · el muro contesta a ' + f2(A.grito) + ' s');
  ok(A.texto === '¡Hombro con hombro! ¡Tu escudo guarda al de tu izquierda!' && frases <= 2 && A.dura <= 4 && d != null && d <= 4 && A.grito <= 4, 'CA20. UNA frase del capitán, ≤ 4 s, con voz grabada; el muro contesta a ≤ 4 s');
  const esc = readFileSync(RAIZ + 'gobierno/maquetas/muro/escena.js', 'utf8');
  ok(/VIDA\.orden\(B\.t, 'a', VIVA\.orden\); ARG = null/.test(esc) && /addEventListener\('pointerdown', ev => \{   \/\* saltar la arenga/.test(esc), 'CA20. tras la frase el muro grita y alza los escudos; un toque la salta');
}

/* ---------- la causa de la derrota ---------- */
{
  const V = crearBatallaViva({ semilla: 2, bot: 'pasivo' });
  for (let i = 0; i < Math.round(400 / DT) && V.fase !== 'fin'; i++) V.paso(DT);
  const W = V.veredicto;
  console.log('   derrota (pasivo s2): «' + (W && W.texto) + '» · causa: «' + (W && W.causa) + '»');
  ok(W && W.gana === 'b' && W.texto === 'Tu muro se ha roto.' && /^No mandaste avanzar/.test(W.causa || '') && W.causa.length <= 60, 'PASE. la derrota trae una línea corta de causa del diario (y el texto no cambia)');
  const c1 = causaDerrota([{ t: 9, tipo: 'orden', bando: 'a', nombre: 'avanzad' }, { t: 125, tipo: 'crisis', bando: 'a', lado: 'izq' }]);
  const c2 = causaDerrota([{ tipo: 'orden', bando: 'a', nombre: 'empujad', aliento: 0.3 }, { tipo: 'orden', bando: 'a', nombre: 'empujad', aliento: 0.2 }]);
  console.log('   otras causas: «' + c1 + '» · «' + c2 + '»');
  ok(c1 === 'Tu ala izquierda cedió en el 2:05.' && /^Empujaste cansados/.test(c2), 'PASE. las otras causas (el ala que cedió con su minuto; empujar sin aliento)');
}

console.log('\n' + bien + ' bien, ' + mal + ' mal\n' + (mal ? 'NO APTO' : 'APTO'));
process.exit(mal ? 1 : 0);
