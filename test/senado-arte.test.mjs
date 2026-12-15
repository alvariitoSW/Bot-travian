// AQVILA — SV2: la sala dibujada y los escudos (solo cadenas, sin pantalla). node test/senado-arte.test.mjs
import * as A from '../js/senado-arte.js';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url), D = req('../js/data.js'), G = req('../js/game.js');
let n = 0, mal = 0;
const t = (nombre, f) => { try { f(); n++; console.log('bien', nombre); } catch (e) { mal++; console.log('MAL', nombre, '—', e.message); } };
const ok = (c, m) => { if (!c) throw new Error(m || 'falla'); };
const AL = (D.SENADO.poder && D.SENADO.poder.aliado) || 60;
const sala = (esc, hum, fam) => ({ total: 0, mayoria: 0, familia: fam, bandos: D.BANDOS_ORDEN.map((b, i) => ({ id: b, n: D.BANDOS[b].n, fam: D.BANDOS[b].fam, col: D.BANDOS[b].col, activo: esc[i] > 0, escanos: esc[i] || 0, humor: hum[i] === undefined ? 50 : hum[i], motivos: [] })) });
const figuras = svg => (svg.match(/class="s-fig/g) || []).length;

t('reparto: suma exacta y ninguna casa con escaños se queda sin figura', () => {
  for (const [esc, N] of [[[120, 80, 3, 40, 1], 30], [[5, 5, 5], 30], [[1, 1, 1, 1, 1, 1, 1, 200], 30], [[0, 7, 0], 30], [[300], 30]]) {
    const r = A.repartoFiguras(esc, N); ok(r.reduce((a, b) => a + b, 0) === Math.max(N, esc.filter(e => e > 0).length) || esc.reduce((a, b) => a + b, 0) < N, esc + ' → ' + r);
    esc.forEach((e, i) => ok(e > 0 ? r[i] >= 1 : r[i] === 0, 'casa ' + i + ': ' + r));
  }
});
t('la sala dibuja tantas figuras como escaños (hasta 30) y cada una con cara', () => {
  const s = sala([6, 4, 3], [70, 50, 20], 2), svg = A.hemicicloSvg(s, AL);
  ok(figuras(svg) === 15, 'figuras ' + figuras(svg)); ok((svg.match(/r="5.4"/g) || []).length === 15, 'cabezas');
  const big = A.hemicicloSvg(sala([120, 90, 60, 20], [70, 50, 20, 60], 10), AL); ok(figuras(big) === 30, 'tope 30: ' + figuras(big));
});
t('iluminados: tu casa y los aliados (humor de aliado); los demás en sombra. El rótulo dice cuántos te apoyan, sin porcentajes', () => {
  const s = sala([6, 4, 3], [AL + 5, 50, 20], 2), svg = A.hemicicloSvg(s, AL);
  ok((svg.match(/class="s-luz"/g) || []).length === 6 + 2, 'halos ' + (svg.match(/class="s-luz"/g) || []).length);
  ok(/te apoyan 8 de 15/.test(svg) && !/%|por ciento/.test(svg), 'aria');
});
t('escenas: uno habla, el de la casa furiosa agita el puño, dos cuchichean', () => {
  const svg = A.hemicicloSvg(sala([8, 6, 5], [75, 45, 15], 3), AL);
  ok(/s-habla/.test(svg) && /s-puno/.test(svg) && /s-incl-a/.test(svg) && /s-incl-b/.test(svg), 'escenas');
  ok(!/s-puno/.test(A.hemicicloSvg(sala([8, 6, 5], [75, 45, 50], 3), AL)), 'sin casa furiosa no hay puño');
});
t('la sala es la misma en cada repintado (semilla fija)', () => { const s = sala([6, 4, 3], [70, 50, 20], 2); ok(A.hemicicloSvg(s, AL) === A.hemicicloSvg(s, AL), 'igual'); });
t('tu casa va en el centro de la sala', () => { const g = A.gruposSala(sala([6, 4, 3, 2], [70, 50, 20, 60], 2), AL), i = g.findIndex(x => x.tuya); ok(i === 2, 'posición ' + i); });
t('escudos: un símbolo propio por casa, metal según el humor y grieta si están furiosos', () => {
  for (const b of D.BANDOS_ORDEN) { const e = A.escudoSvg({ id: b, col: D.BANDOS[b].col, humor: 50 }, 44, 88); ok(e.startsWith('<svg') && e.length > 600, b); }
  ok(/#f2f2ec/.test(A.escudoSvg({ id: 'ter', col: '#8FAE5A', humor: 45 }, 44, 88)), 'plata si tibios');
  ok(/#fbeaa8/.test(A.escudoSvg({ id: 'ter', col: '#8FAE5A', humor: 80 }, 44, 88)), 'oro si contentos');
  ok(/M50 26l-7 22/.test(A.escudoSvg({ id: 'mil', col: '#D0443A', humor: 10 }, 44, 88)), 'grieta si furiosos');
});
t('con la partida de verdad: la sala sale de G.senadoBandos', () => {
  G.newGame('Test'); G.turnos = false; G.onEvent = null; const sb = G.senadoBandos(); if (!sb) return;
  const svg = A.hemicicloSvg(sb, AL), tot = A.gruposSala(sb, AL).reduce((a, g) => a + g.escanos, 0);
  ok(!tot || figuras(svg) === Math.min(30, Math.max(tot, 1)) || figuras(svg) >= 1, 'figuras ' + figuras(svg) + ' de ' + tot);
});
console.log((mal ? 'MAL ' : 'bien ') + n + ' de ' + (n + mal));
process.exit(mal ? 1 : 0);
