// AQVILA — SV3: Fama, Edictos, la casa de una familia y la guerra civil (solo cadenas). node test/senado-vistas.test.mjs
import * as A from '../js/senado-arte.js';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url), D = req('../js/data.js'), G = req('../js/game.js');
let n = 0, mal = 0;
const t = (nombre, f) => { try { f(); n++; console.log('bien', nombre); } catch (e) { mal++; console.log('MAL', nombre, '—', e.message); } };
const ok = (c, m) => { if (!c) throw new Error(m || 'falla'); };
const nueva = () => { const s = G.newGame('Test'); G.turnos = false; G.onEvent = null; return s; };

t('fama: un tambor y una placa por nivel; los alcanzados de oro, el de ahora «ROMA, AQUÍ», los demás con candado', () => {
  for (let i = 1; i <= D.FAMA.length; i++) {
    const h = A.famaVista(Object.assign({ i, puntos: 0, sig: D.FAMA[i] ? D.FAMA[i].desde : null }, D.FAMA[i - 1]), D.FAMA);
    ok((h.match(/class="sv3-med/g) || []).length === D.FAMA.length, 'medallones');
    ok((h.match(/sv3-med oro/g) || []).length === i, 'oro ' + i); ok((h.match(/ROMA, AQUÍ/g) || []).length === 1, 'aquí');
    ok((h.match(/M5 11h14v10H5z/g) || []).length === D.FAMA.length - i, 'candados');
  }
  ok(/Roma ya está en lo más alto/.test(A.famaVista(Object.assign({ i: 6, sig: null }, D.FAMA[5]), D.FAMA)), 'tope');
});
t('edictos: cuatro tablas con lo que dan y lo que cuestan; el puesto con sello y «Quitar»; en espera, los demás bloqueados', () => {
  const o = { E: D.EDICTOS, puesto: 'concordia', espera: 0, usados: 1, max: 3, ciudad: 'Roma' }, h = A.edictosVista(o);
  ok((h.match(/class="sv3-tabla[ "]/g) || []).length === Object.keys(D.EDICTOS).length, 'tablas');
  ok((h.match(/data-act="edicto"/g) || []).length === 4 && />Quitar</.test(h) && (h.match(/>Poner</g) || []).length === 3, 'botones');
  ok(/\+25 % comercio/.test(h) && /\+3 al más enfadado/.test(h) && /−25 al mes/.test(h), 'efectos de data.js');
  const e = A.edictosVista(Object.assign({}, o, { espera: 7 })); ok((e.match(/ disabled/g) || []).length === 3 && /7 meses/.test(e), 'espera');
  for (const k in D.EDICTOS) ok(fs.existsSync(new URL('../assets/senado/e-' + k + '.jpg', import.meta.url)), 'imagen de ' + k);
});
t('la casa: furiosos = «Te han cerrado la puerta» y escudo partido; lo que quieren y, si es una obra, su botón', () => {
  const g = { id: 'mil', fam: 'Escipiones', n: 'Militares', col: '#D0443A', escanos: 5, humor: 20, animo: 'enfadada', tend: -4 };
  const h = A.familiaVista(g, { pide: 'Una granja', pideBoton: ['sv-construir', 'granja', 'Construir una granja'], mania: 'arcas llenas', motivo: 'Sin murallas (−2)', civil: true });
  ok(/Te han cerrado la puerta/.test(h) && /M50 26l-7 22/.test(h) && /FURIOSOS/.test(h) && /−4/.test(h), 'furiosos');
  ok(/data-act="sv-construir" data-v="granja"/.test(h) && /data-v="civil"/.test(h), 'botones');
  ok(/Apio Claudio/.test(A.familiaVista(g, { jefe: { n: 'Apio Claudio', cargo: 'censor', dice: 'Hola' } })) && !/sv3-jefe/.test(A.familiaVista(g, {})), 'jefe');
  ok(/Te abren la puerta/.test(A.familiaVista(Object.assign({}, g, { humor: 80, animo: 'contenta', tend: 2 }), {})), 'contentos');
});
t('crisis (H1): con aviso, los meses que quedan y «Ver su casa»; al estallar, las dos salidas de D.CRISIS con las cifras de D.CIVIL', () => {
  const av = A.civilVista({ fase: 'aviso', bando: 'mil', crisis: D.CRISIS.mil, fam: 'Escipiones', quedan: 7, precio: 600 }, D.CIVIL);
  ok(/>7</.test(av) && /meses/.test(av) && /data-act="sv-casa" data-v="mil"/.test(av) && !/data-act="civil"/.test(av), 'aviso');
  const gu = A.civilVista({ fase: 'lucha', bando: 'mil', crisis: D.CRISIS.mil, fam: 'Escipiones', quedan: 0, precio: 600 }, D.CIVIL);
  ok(/data-v="pactar"/.test(gu) && /data-v="aplastar"/.test(gu) && /−600 denarios/.test(gu) && /vuelven a 55/.test(gu) && /−15 % tropas/.test(gu) && /\+4 los demás/.test(gu), 'estalla');
  ok(gu.includes(D.CRISIS.mil.pactar.n) && gu.includes(D.CRISIS.mil.aplastar.n) && av.includes(D.CRISIS.mil.aviso) && [av, gu].every(x => x.includes(D.CRISIS.mil.real) && !/guerra civil/i.test(x)), 'textos de la crisis');
  for (const b of D.CIVIL.secesion) ok(/perderás hasta 2 ciudades/.test(A.civilVista({ fase: 'aviso', bando: b, crisis: D.CRISIS[b], fam: 'X', quedan: 3, precio: 0, secesion: true }, D.CIVIL)), 'secesión ' + b);
});
t('con la partida de verdad: la fama de G.famaRoma se pinta sin errores', () => { nueva(); const F = G.famaRoma(); ok(A.famaVista(F, D.FAMA).includes(F.n), 'nombre'); });
t('las imágenes del Senado están en el repositorio y en la caché', () => {
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const f of ['columna', 'pizarra', 'muro-edictos', 'domus', 'duelo', 'pacto', 'aplastar', 'losa-marmol', 'losa-hierro']) { ok(fs.existsSync(new URL('../assets/senado/' + f + '.jpg', import.meta.url)), f); ok(sw.includes('assets/senado/' + f + '.jpg'), 'caché ' + f); }
  ok(fs.existsSync(new URL('../assets/senado/LICENSE.txt', import.meta.url)), 'licencia');
});
console.log((mal ? 'MAL ' : 'bien ') + n + ' de ' + (n + mal));
process.exit(mal ? 1 : 0);