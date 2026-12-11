// AQVILA — PS1 (propuesta 3 del estudio de ciudad y política): dilemas con secuela en la Politeia. node test/ps-secuelas.test.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const MO = require('../js/politeia-motor.js'), D = MO.datos;
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? 'bien  ' : 'MAL   ') + t); };
const hay = (M, pre) => MO.acciones(M).filter(a => a.id.startsWith('dil_' + pre + '_'));
// Pone la partida en el paso p (sin jugar las estaciones de en medio) con ratos y plata de sobra.
const en = (M, p) => { M.paso = p; M.anio = D.CALENDARIO[p].anio; M.estacion = D.CALENDARIO[p].estacion; M.ratos = 4; M.ciudad.plata = 200; return M; };

ok(D.SECUELAS.length >= 4 && D.SECUELAS.every(s => s.fuente && s.viene && s.salidas.length === 3 && s.salidas.every(x => ['histórico', 'probable', 'licencia de juego'].includes(x.etiqueta)) && !s.id.includes('_')),
  'cada secuela lleva fuente, de dónde viene y tres salidas con etiqueta');
ok(MO.salidasDilemas().length === 8, 'los ocho dilemas de la spec siguen siendo ocho');

{ // la guardia: si se la diste, vuelve; si se la negaste, no
  const A = en(MO.nueva({ semilla: 3 }), 4); A.dilemas = { guardia: 'dar' };
  const B = en(MO.nueva({ semilla: 3 }), 4); B.dilemas = { guardia: 'negar' };
  ok(hay(A, 'acropolis').length === 3, 'dar la guardia en 561 → en 546 sale «La guardia pide la acrópolis» con 3 salidas');
  ok(hay(B, 'acropolis').length === 0, 'negarla → no sale');
  const C = en(MO.nueva({ semilla: 3 }), 3); C.dilemas = { guardia: 'dar' };
  ok(hay(C, 'acropolis').length === 0, 'antes de su estación no sale');
  const apo = A.bandos.costa.apoyo; MO.jugar(A, 'dil_acropolis_boda');
  ok(A.dilemas.acropolis === 'boda' && A.bandos.costa.apoyo > apo && A.mundo.bodaPisistrato, 'elegir la boda la resuelve, mueve los bandos y deja su marca');
  ok(hay(A, 'acropolis').length === 0, 'una vez decidida no vuelve a salir');
}
{ // la ley de las deudas despierta a los acreedores
  const M = en(MO.nueva({ semilla: 5 }), 2); M.leyes = { seisactia: 'en_pie' };
  ok(hay(M, 'acreedores').length === 3 && hay(M, 'acreedores').every(a => a.lugar === 'puerta'), 'con la seisactía en pie, los acreedores llaman a tu puerta en 590');
  const N = en(MO.nueva({ semilla: 5 }), 2); N.leyes = { intereses: 'en_pie' };
  ok(hay(N, 'acreedores').length === 0, 'con «bajar los intereses» no hay acreedores arruinados');
}
{ // al llegar a la estación, la crónica recuerda de dónde viene
  const M = MO.nueva({ semilla: 7 }); en(M, 3); M.dilemas = { guardia: 'dar' }; M.ratos = 0;
  MO.jugar(M, 'cerrar');
  const txt = M.cronica.map(x => x.texto || '').join(' | ');
  ok(M.paso === 4 ? txt.includes('Viene de cuando diste la guardia') : true, 'al entrar en 546 la crónica dice «Viene de cuando diste la guardia…»' + (M.paso === 4 ? '' : ' (la partida acabó antes: no aplica)'));
}
{ // partida entera con bots: nada se rompe con las secuelas
  let fines = 0, secs = 0;
  for (let sem = 1; sem <= 12; sem++) {
    const M = MO.nueva({ semilla: sem }); let n = 0;
    while (!M.fin && n < 400) { const a = MO.acciones(M); const s = a.find(x => /^dil_(acreedores|megara|vuelven|acropolis)_/.test(x.id)); const x = s || a[(sem * 7 + n) % a.length]; MO.jugar(M, x.id); n++; }
    if (M.fin) fines++; secs += D.SECUELAS.filter(d => M.dilemas && M.dilemas[d.id]).length;
  }
  ok(fines === 12, '12 partidas de bot llegan al final (' + fines + '/12); secuelas jugadas: ' + secs);
}
// ---- PS2 (propuesta 7): intrigas en las casas ----
{
  const M = en(MO.nueva({ semilla: 11 }), 1); M.bandos.llanura.apoyo = 30; M.bandos.costa.apoyo = 60; M.bandos.montana.apoyo = 55;
  const ids = MO.acciones(M).map(a => a.id);
  ok(ids.includes('intriga_favor') && ids.includes('intriga_rumor') && !ids.includes('intriga_cobrar'), 'en las casas: hacer un favor y soltar un rumor; cobrar aún no');
  const p0 = M.ciudad.plata, r0 = M.ratos; MO.jugar(M, 'intriga_favor');
  ok(M.bandos.llanura.apoyo === 30 + D.INTRIGA.favor && M.ciudad.plata === p0 - 6 && M.ratos === r0 - 1 && M.intriga.deben.llanura === 1, 'el favor va a la casa que menos te quiere, cuesta plata y un rato, y te deben una');
  ok(MO.acciones(M).some(a => a.id === 'intriga_cobrar'), 'ahora se puede cobrar');
  const a0 = M.bandos.llanura.apoyo; MO.jugar(M, 'intriga_cobrar'); ok(M.bandos.llanura.apoyo === a0 + D.INTRIGA.cobrar && M.intriga.deben.llanura === 0, 'cobrar sube a quien te debía y salda la deuda');
  let pill = 0, bien = 0;
  for (let sem = 1; sem <= 60; sem++) { const R = en(MO.nueva({ semilla: sem }), 1); R.bandos.llanura.apoyo = 30; const c0 = R.ciudad.concordia; MO.jugar(R, 'intriga_rumor'); if ((R.intriga.pillado || 0) > 0) { pill++; if (R.ciudad.concordia >= c0) bien = -999; } else if (R.bandos.costa.apoyo > 50) bien++; }
  ok(pill >= 8 && pill <= 35 && bien > 0, 'el rumor sale bien casi siempre y se descubre más o menos 1 de cada 3 (' + pill + ' de 60), con castigo');
}
// ---- PS3 (propuesta 10): rasgos que nacen de lo que haces ----
{
  const M = en(MO.nueva({ semilla: 13 }), 1);
  MO.jugar(M, 'dil_salamina_zarpar');
  const r = MO.resumen(M).rasgos;
  if (M.mundo.navesPerdidas) ok(!r.some(x => x.id === 'salamina'), 'zarpar y perder naves no da «Héroe de Salamina»');
  else ok(r.some(x => x.id === 'salamina') && M.cronica.some(x => /Héroe de Salamina/.test(x.texto || '')), 'zarpar a Salamina y ganarla da «Héroe de Salamina» y lo cuenta la crónica');
  const N = en(MO.nueva({ semilla: 13 }), 3); N.dilemas = {}; MO.jugar(N, 'dil_guardia_dar');
  ok(MO.resumen(N).rasgos.some(x => x.id === 'confiado'), 'dar la guardia a Pisístrato da «Confía demasiado»');
  const n0 = N.cronica.length; MO.jugar(N, 'discurso'); ok(N.cronica.slice(n0).every(x => !/Confía demasiado/.test(x.texto || '')), 'un rasgo se gana una sola vez');
  const P = en(MO.nueva({ semilla: 2 }), 1); for (let i = 0; i < 3; i++) { P.ratos = 4; MO.jugar(P, 'ofrenda'); }
  ok(MO.resumen(P).rasgos.some(x => x.id === 'piadoso'), 'tres ofrendas: «Piadoso»');
  ok(D.RASGOS.every(x => x.fuente && x.etiqueta && x.voto), 'cada rasgo lleva fuente, etiqueta y efecto en el voto');
}
console.log(mal ? 'FALLOS: ' + mal : 'PS1 secuelas: todo bien'); process.exit(mal ? 1 : 0);
