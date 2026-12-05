/* AQVILA — OB-P1 · El núcleo del motor único (js/batalla/), sin pantalla. node test/ob-p1-muro.test.mjs
   Lo que se tiene que cumplir (gobierno/aspecto/OB-P1.md, cosa 7, y el duelo de la cosa 5):
   el bloque que empuja gana suelo; la línea se comba por el lado débil; la huida empieza por detrás; los muertos se quedan donde cayeron;
   el herido recula; el duelo respeta la ventana de parada; misma semilla, mismo resultado. */
import assert from 'node:assert';
import { crearBatalla, MURO } from '../js/batalla/motor.js';
import { DUELO, armar, escudo, impacto, juzgaParada } from '../js/batalla/duelo.js';
import { TROPAS, CAMPOS } from '../js/batalla/tropas.js';
import { crearAzar } from '../js/combate.js';
let n = 0, mal = 0;
function t(nombre, f) { try { f(); n++; console.log('bien', nombre); } catch (e) { mal++; console.log('MAL', nombre, '—', e.message); } }
const DT = 1 / 30;
const dos = (fa = 8, fb = 8, semilla = 7) => crearBatalla({ semilla, bloques: [
  { id: 'a', bando: 'a', frente: 8, filas: fa, x: 0, z: 6, yaw: 0 }, { id: 'b', bando: 'b', frente: 8, filas: fb, x: 0, z: -6, yaw: Math.PI }], tu: { bloque: 'a', col: 4 } });
const corre = (B, s, fn) => { for (let i = 0; i < Math.round(s / DT); i++) { const e = B.paso(DT); if (fn) fn(e); } };
const media = L => L.reduce((a, b) => a + b, 0) / Math.max(1, L.length);
/* la verdad son los hombres: dónde está de verdad la primera fila de cada columna (z) */
const frenteZ = (B, id, cols) => media(B.bloque(id).cols.filter((c, i) => !cols || cols.includes(i)).map(c => c.ids[0]).filter(Boolean).map(h => h.z));
const choca = B => { let k = 0; while (!B.bloque('a').cols.some(c => c.tChoque != null) && k++ < 900) B.paso(DT); };

t('0. cada tropa tiene sus seis números (ataque, defensa, armadura, daño, perforante, carga) y su fuente', () => {
  for (const [id, T] of Object.entries(TROPAS)) { for (const c of CAMPOS) assert.ok(Number.isFinite(T[c]), id + ' sin ' + c); assert.ok(T.fuente && T.dictamen, id + ' sin fuente'); }
});

t('1. el bloque que empuja (8 filas contra 4) gana suelo de verdad: sus hombres avanzan y los del otro retroceden', () => {
  const B = dos(8, 4); B.tu.auto = true; B.orden('a', { avance: 1 }); B.orden('b', { avance: 1 }); choca(B);
  const za = frenteZ(B, 'a'), zb = frenteZ(B, 'b'); corre(B, 20);
  const ga = za - frenteZ(B, 'a'), gb = zb - frenteZ(B, 'b');   /* el bando a avanza hacia −z */
  console.log(`   en 20 s: la primera fila de a avanza ${ga.toFixed(2)} m; la de b retrocede ${gb.toFixed(2)} m (terreno a ${B.bloque('a').terreno.toFixed(2)}, b ${B.bloque('b').terreno.toFixed(2)})`);
  assert.ok(ga > 1.5 && gb > 1.5, `a gana ${ga}, b pierde ${gb}`);
  assert.ok(B.bloque('b').terreno < -1.5, 'b no ha perdido suelo');
});

t('2. la línea se comba por donde es débil (menos hombres y cansados en un ala), con varias semillas', () => {
  const L = [];
  for (const sem of [7, 8, 9, 10, 11]) {
    const B = dos(8, 8, sem); B.tu.auto = true; B.orden('a', { avance: 1 }); B.orden('b', { avance: 0.6 }); choca(B);
    /* el ala izquierda de b (sus columnas 5–7, frente a las columnas 0–2 de a) se queda con 2 hombres por columna y agotada */
    B.forzar.vacia('b', [5, 6, 7], 2); B.forzar.cansa('b', [5, 6, 7], 0.9);
    const z0 = frenteZ(B, 'a', [0, 1, 2]), z1 = frenteZ(B, 'a', [5, 6, 7]); corre(B, 15);
    L.push((z0 - frenteZ(B, 'a', [0, 1, 2])) - (z1 - frenteZ(B, 'a', [5, 6, 7])));
  }
  console.log(`   a avanza más frente al ala débil que frente a la fuerte: ${L.map(x => x.toFixed(2)).join(', ')} m (semillas 7–11)`);
  assert.ok(Math.min(...L) > 0.25 && media(L) > 1, `comba ${L}`);   /* en todas se comba; de media, más de 1 m */
});

t('3. al romperse, la huida empieza por las filas de atrás', () => {
  const B = dos(8, 8); B.tu.auto = true; B.orden('a', { avance: 1 }); B.orden('b', { avance: 1 }); choca(B); corre(B, 3);
  B.forzar.moral('b', 1, 'bajas'); const filas = [];
  corre(B, 8, e => { for (const x of e) if (x.tipo === 'huye' && x.id.startsWith('b:')) filas.push(x.fila); });
  const prim = filas.slice(0, 8), ult = filas.slice(-8);
  console.log(`   huyen ${filas.length}; las 8 primeras, de las filas ${prim.join(',')}; las 8 últimas, de ${ult.join(',')}`);
  assert.ok(filas.length >= 50, 'huyen pocos');
  assert.ok(media(prim) >= 5.5 && media(ult) <= 1.5, 'no empieza por detrás');
});

t('4. los muertos se quedan donde cayeron y caen en el sentido del empuje', () => {
  const B = dos(8, 5, 3); B.tu.auto = true; B.forzar.moral('b', -5); B.orden('a', { avance: 1 }); B.orden('b', { avance: 1 }); choca(B); corre(B, 4);   /* b no se rompe: aguanta empujado */
  const caidos = []; let k = 0; while (caidos.filter(h => h.bando === 'b').length < 3 && k++ < 30 * 400) { for (const x of B.paso(DT)) if (x.tipo === 'cae') caidos.push(B.porId(x.id)); }
  assert.ok(caidos.length >= 3, 'no cae nadie');
  const antes = caidos.map(h => [h.x, h.z, h.muerto.dx, h.muerto.dz]); corre(B, 30);
  caidos.forEach((h, i) => { assert.deepStrictEqual([h.x, h.z, h.muerto.dx, h.muerto.dz], antes[i], h.id + ' se ha movido'); assert.ok(!h.vivo); });
  /* a empuja a b: los de b caen hacia la espalda de b (hacia donde les empujan), nunca hacia a */
  const deB = caidos.filter(h => h.bando === 'b'), atras = deB.map(h => { const F = [Math.sin(h.muerto.yaw), -Math.cos(h.muerto.yaw)]; return -(h.muerto.dx * F[0] + h.muerto.dz * F[1]); });
  console.log(`   ${caidos.length} caídos, quietos 30 s; los de b caen hacia su espalda: ${atras.map(x => x.toFixed(2)).join(', ')}`);
  assert.ok(atras.every(x => x > 0.3), 'alguno cae hacia el que empuja');
});

t('5. el herido recula un paso', () => {
  const B = dos(8, 8, 4); B.tu.auto = true; B.orden('a', { avance: 1 }); B.orden('b', { avance: 0.5 }); choca(B);
  let h = null, p0 = null; let k = 0; while (!h && k++ < 30 * 300) for (const x of B.paso(DT)) if (x.tipo === 'herido' && !h) { h = B.porId(x.id); p0 = [h.x, h.z]; }
  assert.ok(h, 'nadie herido'); const F = [Math.sin(h.bloque.yaw), -Math.cos(h.bloque.yaw)]; let atras = 0;
  corre(B, 0.8, () => { atras = Math.max(atras, -((h.x - p0[0]) * F[0] + (h.z - p0[1]) * F[1])); });
  console.log(`   ${h.id} recula ${atras.toFixed(2)} m`);
  assert.ok(atras > 0.25, 'no recula');
});

t('6. el duelo respeta la ventana de parada (a tiempo abre; antes, bloquea; tarde o sin escudo, se tira; de flanco, no cubre)', () => {
  const hom = (id, bando, x, z, yaw) => ({ id, bando, x, z, yaw, vivo: true, huye: false, vida: 1, cansancio: 0, tropa: TROPAS.hoplita, escudoTipo: 'aspis', escudo: { alzado: false, desde: -9 }, d: { fase: 'guardia' } });
  const caso = (alza, x = 0) => { const a = hom('a', 'a', x, 0, Math.PI), d = hom('d', 'b', 0, 1.7, 0); armar(a, d, 0); if (alza != null) escudo(d, alza, true); return juzgaParada(d, a); };
  const fin = DUELO.arma;
  assert.strictEqual(caso(fin - 0.05), 'parada'); assert.strictEqual(caso(fin - DUELO.ventana + 0.01), 'parada'); assert.strictEqual(caso(fin + DUELO.golpe * 0.5), 'parada');
  assert.strictEqual(caso(0.05), 'bloqueo'); assert.strictEqual(caso(fin - DUELO.ventana - 0.05), 'bloqueo');
  assert.strictEqual(caso(null), 'nada');
  /* de flanco derecho (el aspis cubre la izquierda): el que ataca está a la derecha del defensor */
  { const a = hom('a', 'a', 1.6, 1.7, -Math.PI / 2), d = hom('d', 'b', 0, 1.7, 0); armar(a, d, 0); escudo(d, fin - 0.05, true); assert.strictEqual(juzgaParada(d, a), 'nada'); }
  /* la parada a tiempo deja abierto al que atacó: con el motor y el jugador */
  const B = dos(8, 8, 9); B.orden('a', { avance: 1 }); B.orden('b', { avance: 1 }); choca(B); corre(B, 1);
  const yo = B.tu.hombre(); let armado = null, res = null, abierto = false;
  for (let i = 0; i < 30 * 60 && !res; i++) {
    const e = B.paso(DT);
    for (const x of e) { if (x.tipo === 'arma' && x.a === yo.id && !armado) armado = B.porId(x.de); if (x.tipo === 'golpe' && x.contraTi && armado && x.de === armado.id) { res = x.res; abierto = armado.d.fase === 'abierto'; } }
    if (armado && !yo.escudo.alzado && B.t >= armado.d.fin - DUELO.ventana * 0.5) B.tu.escudo(true);
  }
  B.tu.escudo(false);
  console.log(`   tu parada a tiempo: ${res}; el rival queda ${abierto ? 'abierto' : 'cerrado'}`);
  assert.strictEqual(res, 'parada'); assert.ok(abierto);
  /* y tu golpe contra el abierto entra casi siempre */
  const r = crearAzar(5); let entra = 0; for (let i = 0; i < 200; i++) { const a = hom('a', 'a', 0, 0, Math.PI), d = hom('d', 'b', 0, -1.7, 0); d.yaw = 0; a.yaw = Math.PI; a.x = 0; a.z = -3.4; d.d = { fase: 'abierto' }; armar(a, d, 0); const R = impacto(a, d, r); if (R.res === 'herida' || R.res === 'muerte') entra++; }
  console.log(`   golpes contra el abierto que entran: ${entra} de 200`);
  assert.ok(entra > 170);
});

t('7. si tu hombre cae, pasas al siguiente de la fila', () => {
  const B = dos(8, 8); const yo = B.tu.hombre(), col = yo.bloque.cols[yo.col], siguiente = col.ids[1];
  const e = []; B.forzar.mata(yo); B.paso(DT);
  assert.strictEqual(B.tu.hombre(), siguiente, 'no pasa al de detrás');
});

t('8. misma semilla, mismo resultado; otra semilla, otro', () => {
  const run = s => { const B = dos(8, 6, s); B.tu.auto = true; B.orden('a', { avance: 1 }); B.orden('b', { avance: 1 }); corre(B, 45); return B.huella(); };
  const a = run(11), b = run(11), c = run(12);
  assert.strictEqual(a, b, 'la misma semilla da otra cosa'); assert.notStrictEqual(a, c, 'otra semilla da lo mismo');
});

t('9. una batalla entera acaba: el bloque más profundo hace huir al otro en menos de 3 minutos', () => {
  const B = dos(8, 6, 21); B.tu.auto = true; B.orden('a', { avance: 1 }); B.orden('b', { avance: 1 }); let rompe = null;
  for (let i = 0; i < 30 * 180 && !rompe; i++) for (const x of B.paso(DT)) if (x.tipo === 'rompe') rompe = x;
  console.log(`   rompe ${rompe && rompe.bloque} a los ${rompe && rompe.t.toFixed(0)} s por «${rompe && rompe.causa}»`);
  assert.ok(rompe && rompe.bloque === 'b');
});

t('10. duelo largo: si cae el de Argos de enfrente, el de detrás da el paso al frente y el duelo sigue con él (OB-P1v10c)', () => {
  let bien = 0; const L = [];
  for (const sem of [1, 2, 3, 4]) {
    const C = MURO.contacto / 2, B = crearBatalla({ semilla: sem, bloques: [
      { id: 'a', bando: 'a', tropa: 'hoplita', frente: 8, filas: 8, x: 0, z: C, yaw: 0 }, { id: 'b', bando: 'b', tropa: 'hoplita', frente: 8, filas: 8, x: 0, z: -C, yaw: Math.PI }], tu: { bloque: 'a', col: 7 } });
    B.orden('b', { avance: 0 }); corre(B, 1);
    const yo = B.tu.hombre(), r = B.rivalDe(yo), col = r.bloque.cols[r.col]; B.forzar.mata(r, yo); const sig = col.ids[0];
    let con = 0; corre(B, 4, () => { const x = B.rivalDe(yo); if (x && x.bloque === r.bloque) con++; });
    L.push(`${sem}: sigue ${sig.id} (fila ${sig.fila}), ${(con / 120 * 100).toFixed(0)} % del tiempo con rival`); if (sig.fila === 0 && con / 120 > 0.8) bien++;
  }
  console.log('   ' + L.join(' · ')); assert.strictEqual(bien, 4, 'en algún duelo nadie ocupa el sitio del caído');
});

console.log(`\n${n} bien, ${mal} mal`);
process.exit(mal ? 1 : 0);
