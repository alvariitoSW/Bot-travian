// La música de Nosala: qué pieza toca en cada momento. node test/nosala-musica.test.mjs
import { elige, VUELTA, VOL } from '../nosala/musica.js';
let mal = 0; const ok = (c, t) => { console.log(c ? 'bien' : 'MAL', t); if (!c) mal++ };
const pasa = (m, seg, e) => { let r; for (let t = 0; t < seg; t += .05) r = elige(m, .05, e); return r.n };
for (const [cap, n] of [['tormenta', 'travesia'], ['orilla', 'camino'], ['tarde', 'camino'], ['noche', 'cueva'], ['alba', 'travesia']]) ok(pasa({}, 2, { cap }) === n, `${cap}: ${n}`);
ok(pasa({}, 2, { cap: null }) === null, 'en los menús, silencio');
ok(pasa({}, 2, { cap: 'tarde', fuego: .72 }) === 'hoguera' && pasa({}, 2, { cap: 'tormenta', fuego: .9 }) === 'travesia', 'junto al fuego, la hoguera; en la tormenta, no');
ok(pasa({}, 2, { cap: 'alba', dios: 1 }) === 'dioses', 'cuando un dios manda, los dioses');
{ const m = {}; pasa(m, 5, { cap: 'noche' }); ok(pasa(m, 1, { cap: 'noche', tension: .3 }) === null, 'si te acecha, la música se calla');
  ok(pasa(m, .1, { cap: 'noche', tension: 1 }) === 'peligro', 'si corre a por ti, peligro al momento');
  ok(pasa(m, 3, { cap: 'noche', tension: 0 }) !== 'cueva', 'no vuelve la calma enseguida'); ok(pasa(m, 10, { cap: 'noche', tension: 0 }) === 'cueva', 'y luego sí') }
{ const m = {}, e = { cap: 'orilla' }; let calla = 0; for (let t = 0; t < 400; t += .05) if (!elige(m, .05, e).n) calla += .05; ok(calla > 50 && calla < 130, `descansa: ${calla.toFixed(0)} de 400 s callada`) }
ok(Object.keys(VUELTA).join() === Object.keys(VOL).join() && Object.values(VOL).every(v => v <= -9), 'todas las piezas tienen su volumen, y es de fondo');
process.exit(mal ? 1 : 0)
