/* AQVILA — ING1 · «la moral tiene motivos» (P-ING1, versión mínima), sin pantalla.
   node test/viva-motivos.test.mjs [--tabla]
   Tres motivos con nombre restan moral en la batalla viva (js/batalla/viva.js): «cae el de al lado» (vecino), «te pillan el flanco» (flanco) y
   «huyen los tuyos cerca» (huyen). Se comprueba que cada uno:
     · sale en el diario con su segundo, su bando, lo que resta y la moral de ese momento;
     · resta de verdad: la misma batalla con el motivo metido a mano acaba con menos moral que sin él;
     · suena: trae su grupo de sonido, que existe en el banco (assets/sonido/<grupo>N.mp3), y la escena lo toca (motivoSuena); y el de «vecino»
       encoge a los vecinos del caído (vida.js);
   y que la crisis (E8) y la rotura (E9) llegan por ellos: la moral está bajo el umbral al abrirse la crisis y hay motivos en los 20 s de antes. */
import assert from 'node:assert';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { crearBatallaViva, VIVA, MOTIVOS, causaDerrota } from '../js/batalla/viva.js';
import { crearVida } from '../gobierno/maquetas/muro/vida.js';

const DT = 1 / 30, RAIZ = fileURLToPath(new URL('../', import.meta.url)), TRES = ['vecino', 'flanco', 'huyen'];
function juega(bot, semilla) {
  const V = crearBatallaViva({ semilla, bot });
  while (V.fase !== 'fin' && V.B.t < 400) V.paso(DT);
  return { bot, semilla, V, d: V.diario };
}
const sens = [1, 2, 3].map(s => juega('sensato', s)), pas = [1, 2].map(s => juega('pasivo', s)), todas = [...sens, ...pas];
const mots = todas.flatMap(r => r.d.filter(x => x.tipo === 'motivo' && TRES.includes(x.motivo)));
if (process.argv.includes('--tabla')) for (const r of todas) {
  const c = {}; for (const x of r.d) if (x.tipo === 'motivo') { const k = x.bando + ':' + x.motivo; c[k] = (c[k] || 0) + 1; }
  console.log(`${r.bot.padEnd(7)} s${r.semilla} ${JSON.stringify(c)} crisis ${r.d.filter(x => x.tipo === 'crisis').map(x => x.bando + '@' + x.t.toFixed(0) + ' moral ' + x.moral + ' ' + JSON.stringify(x.por)).join('; ')} · rompe ${r.d.filter(x => x.tipo === 'rompe').map(x => x.bando + '@' + x.t.toFixed(0) + ' ' + JSON.stringify(x.por)).join('')} · gana ${r.V.veredicto.gana}`);
}

let n = 0, mal = 0;
function t(nombre, f) { try { f(); n++; console.log('bien', nombre); } catch (e) { mal++; console.log('MAL', nombre, '—', e.message); } }

t('M1. los tres motivos salen en el diario, con nombre, segundo, bando, lo que restan y la moral', () => {
  for (const m of TRES) assert.ok(mots.some(x => x.motivo === m), 'nunca sale ' + m);
  for (const x of mots) { assert.strictEqual(x.texto, MOTIVOS[x.motivo]); assert.ok(typeof x.t === 'number' && x.t > 0); assert.ok(x.bando === 'a' || x.bando === 'b'); assert.ok(x.resta >= 0 && typeof x.moral === 'number'); }
  const conResta = mots.filter(x => x.resta > 0).length; assert.ok(conResta >= 0.95 * mots.length, `${conResta} de ${mots.length} restan algo`);
});
t('M2. en las batallas salen los tres en tu bando (sensato y pasivo) y «huyen» antes de cada rotura tuya', () => {
  for (const m of TRES) assert.ok(todas.some(r => r.d.some(x => x.tipo === 'motivo' && x.motivo === m && x.bando === 'a')), 'tu bando nunca tiene ' + m);
  for (const r of pas) { const ro = r.d.find(x => x.tipo === 'rompe'); assert.ok(r.d.filter(x => x.tipo === 'motivo' && x.motivo === 'huyen' && x.bando === 'a' && x.t <= ro.t).length >= 2, `pasiva s${r.semilla}: huyen pocos antes de romper`); }
});
/* M3: la misma batalla dos veces hasta el segundo 70; en una se mete el motivo a mano. 2 s después, menos moral */
for (const m of TRES) t(`M3. «${MOTIVOS[m]}» resta: con él, la moral queda más baja que sin él`, () => {
  const corre = (V, s) => { while (V.B.t < s) V.paso(DT); };
  const A = crearBatallaViva({ semilla: 2, bot: 'sensato' }), B = crearBatallaViva({ semilla: 2, bot: 'sensato' });
  corre(A, 70); corre(B, 70);
  const antes = B.B.bloque('a').motivos || 0, e = B.motiva('a', m);
  assert.ok(e && e.tipo === 'motivo' && e.motivo === m && e.resta > 0, 'no restó: ' + JSON.stringify(e));
  assert.ok(Math.abs((B.B.bloque('a').motivos || 0) - antes - e.resta) < 1e-9, 'el motor no lo recibe');
  assert.ok(B.diario.includes(e), 'no quedó en el diario');
  corre(A, 72); corre(B, 72);
  const dif = A.B.bloque('a').moral - B.B.bloque('a').moral;
  assert.ok(dif >= 0.5 * e.resta, `moral sin ${A.B.bloque('a').moral.toFixed(3)}, con ${B.B.bloque('a').moral.toFixed(3)} (resta ${e.resta})`);
});
t('M4. cada motivo suena: su grupo existe en el banco, los tres suenan distinto, y la escena los toca', () => {
  const grupos = {};
  for (const x of mots) { assert.ok(x.sonido && x.sonido.grupo && x.sonido.v > 0, 'sin sonido: ' + JSON.stringify(x)); grupos[x.motivo] = x.sonido.grupo; }
  for (const m of TRES) assert.ok(fs.existsSync(RAIZ + 'assets/sonido/' + grupos[m] + '1.mp3'), `no está assets/sonido/${grupos[m]}1.mp3`);
  assert.strictEqual(new Set(TRES.map(m => grupos[m])).size, 3, 'dos motivos suenan igual: ' + JSON.stringify(grupos));
  const esc = fs.readFileSync(RAIZ + 'gobierno/maquetas/muro/escena.js', 'utf8');
  assert.ok(/e\.tipo === 'motivo' && !callado\) motivoSuena\(e\)/.test(esc) && /function motivoSuena\(e\)[\s\S]{0,800}nota\('motivo', e\.sonido\.grupo/.test(esc), 'la escena no toca los motivos');
});
t('M5. «cae el de al lado» se ve: los vecinos del caído se encogen hacia él (vida.js)', () => {
  const r = todas.find(r => r.d.some(x => x.tipo === 'motivo' && x.motivo === 'vecino' && x.vecinos && x.vecinos.length >= 2));
  const e = r.d.find(x => x.tipo === 'motivo' && x.motivo === 'vecino' && x.vecinos && x.vecinos.length >= 2);
  const V = crearBatallaViva({ semilla: r.semilla, bot: r.bot }); while (V.B.t < e.t - 1e-6) V.paso(DT);
  const VI = crearVida(); VI.evento(e, e.t); VI.paso(V.B.hombres, e.t + 0.4, DT);
  const vistos = e.vecinos.filter(id => { const I = VI.info(id); return I && I.rea.some(x => x.tipo === 'vecino' && x.de === e.id); });
  assert.ok(vistos.length >= 1, `ningún vecino se encoge (${e.vecinos.join(', ')})`);
});
t('M6. la crisis llega por los motivos: al abrirse, la moral está bajo el umbral y hubo ≥ 2 motivos en los 20 s de antes', () => {
  for (const r of todas) for (const c of r.d.filter(x => x.tipo === 'crisis')) {
    assert.ok(c.moral < VIVA.crisis.moral + 1e-9, `${r.bot} s${r.semilla} crisis ${c.bando}@${c.t}: moral ${c.moral}`);
    const k = Object.entries(c.por || {}).filter(([m]) => TRES.includes(m)).reduce((a, [, v]) => a + v, 0); assert.ok(k >= 2, `${r.bot} s${r.semilla} crisis ${c.bando}@${c.t}: ${JSON.stringify(c.por)}`);
  }
});
t('M7. la rotura llega por los motivos: ≥ 3 en los 20 s de antes, con «huyen» entre ellos', () => {
  for (const r of todas) { const ro = r.d.find(x => x.tipo === 'rompe'); const p = ro.por || {}, k = TRES.reduce((a, m) => a + (p[m] || 0), 0);
    assert.ok(k >= 3 && p.huyen >= 1, `${r.bot} s${r.semilla} rompe ${ro.bando}@${ro.t}: ${JSON.stringify(p)}`); }
});
t('M8. el capitán que grita en tu crisis te rehace (cuarto motivo, el bueno): resta negativa', () => {
  const v = todas.flatMap(r => r.d.filter(x => x.tipo === 'motivo' && x.motivo === 'voz'));
  assert.ok(v.length >= 3 && v.every(x => x.bando === 'a' && x.resta <= 0), JSON.stringify(v.slice(0, 3)));
});
t('M9. el cartel de la derrota nombra los motivos que pesaron (examen ING1: «el cartel culpa a otra cosa»)', () => {
  const D = [{ t: 9, tipo: 'orden', bando: 'a', nombre: 'avanzad' }, { t: 76, tipo: 'crisis', bando: 'a', lado: 'der', fase: 'inicio' }, { t: 100, tipo: 'crisis', bando: 'a', lado: 'izq', fase: 'inicio' }]
    .concat([95, 101, 104, 108, 110].map(t => ({ t, tipo: 'motivo', motivo: 'vecino', bando: 'a', resta: 0.05, lado: 'izq' })), [{ t: 103, tipo: 'motivo', motivo: 'flanco', bando: 'a', resta: 0.05, lado: 'izq' }, { t: 112, tipo: 'motivo', motivo: 'huyen', bando: 'a', resta: 0.06, lado: 'der' }]);
  const c = causaDerrota(D);
  assert.ok(/^Cayeron 5 a tu lado y te pillaron el flanco en tu ala izquierda\.$/.test(c), c);
  const ps = juega('pasivo', 2).V.veredicto.causa; assert.ok(/^No mandaste avanzar/.test(ps), ps);   /* sin órdenes, la causa sigue siendo esa */
});
console.log(`\n${n} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
