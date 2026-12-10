/* AQVILA · OB-P1v10d · CA13 · Auditoría del yelmo corintio hecho por código (yelmo.js). Aquí no hay Blender: esto hace sus veces (bx_audit).
   node gobierno/maquetas/muro/audita-yelmo.mjs   → código 1 si algo no pasa.
   Construye la malla en Node sobre la cabeza del soldado fino (assets/soldados/hoplita.json/.bin) y dice: triángulos (≤ 600), vértices, caras
   degeneradas (0), normales hacia fuera (%), aristas abiertas fuera del borde de abajo previsto (0), tamaño (cm) y lo que separa el yelmo del
   cuenco viejo (informativo: a quien lleva el nuevo se le pliega) y de la cabeza (nada dentro: cada punto de la cabeza que cubre el yelmo queda por
   debajo de su casco, en el nivel fino y en el de lejos). */
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { hazYelmo, puntosCabeza, CENTRO } from '../../../js/gfx/yelmo.js';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url));

export function cargaNivel(suf = '') {
  const j = JSON.parse(readFileSync(RAIZ + `assets/soldados/hoplita${suf}.json`, 'utf8')), b = readFileSync(RAIZ + `assets/soldados/hoplita${suf}.bin`), buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
  const n = j.verts, o = j.off, P = new Float32Array(buf, o.pos, n * 3), SI = new Uint8Array(buf, o.si, n * 4), I = j.idx32 ? new Uint32Array(buf, o.idx, j.tris * 3) : new Uint16Array(buf, o.idx, j.tris * 3);
  const pz = {}; let t = 0; for (const [nom, k] of Object.entries(j.piezas)) { const s = new Set(); for (let q = t * 3; q < (t + k) * 3; q++) s.add(I[q]); t += k; pz[nom] = [...s]; }
  return { j, pos: v => [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]], pz, huesoDe: v => SI[v * 4] };
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lar = a => Math.hypot(...a);

const N0 = cargaNivel(''), Y = hazYelmo(puntosCabeza(N0.pos, N0.pz, N0.huesoDe, N0.j.huesos));
const { P, I, N, nCasco } = Y, nv = P.length / 3, nt = I.length / 3, pt = v => [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]];
let degen = 0, fuera = 0, nCas = 0; const aristas = new Map();
for (let t = 0; t < nt; t++) { const [a, b, c] = [I[t * 3], I[t * 3 + 1], I[t * 3 + 2]], n = cruz(sub(pt(b), pt(a)), sub(pt(c), pt(a))), ar = lar(n) / 2;
  if (ar < 1e-8 || a === b || b === c || a === c) degen++;
  if (a < nCasco && b < nCasco && c < nCasco) { nCas++; const g = [0, 1, 2].map(k => (P[a * 3 + k] + P[b * 3 + k] + P[c * 3 + k]) / 3); if (dot(n, sub(g, CENTRO)) > 0) fuera++; }
  for (const [p, q] of [[a, b], [b, c], [c, a]]) { const k = Math.min(p, q) + ',' + Math.max(p, q); aristas.set(k, (aristas.get(k) || 0) + 1); } }
/* la cimera es un tubo cerrado: su volumen con signo > 0 = normales hacia fuera */
let vol = 0; for (let t = 0; t < nt; t++) { const [a, b, c] = [I[t * 3], I[t * 3 + 1], I[t * 3 + 2]]; if (a >= nCasco) vol += dot(pt(a), cruz(pt(b), pt(c))) / 6; }
const abiertas = [...aristas.entries()].filter(([, n]) => n === 1).map(([k]) => k.split(',').map(Number)), previstas = abiertas.filter(([a, b]) => a > nCasco - 1 - 24 && b > nCasco - 1 - 24 && a < nCasco && b < nCasco), raras = abiertas.length - previstas.length;
const noMani = [...aristas.values()].filter(n => n > 2).length;
const mn = [9, 9, 9], mx = [-9, -9, -9]; for (let v = 0; v < nCasco; v++) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], P[v * 3 + k]); mx[k] = Math.max(mx[k], P[v * 3 + k]); }
/* lo que separa: por cada punto, el rayo desde el centro hasta el casco (si lo cruza): casco − punto (m). < 0 = el punto sale por fuera */
function corta(o, d) { let tm = Infinity; for (let t = 0; t < nt; t++) { const [a, b, c] = [I[t * 3], I[t * 3 + 1], I[t * 3 + 2]]; if (a >= nCasco) continue; const A = pt(a), e1 = sub(pt(b), A), e2 = sub(pt(c), A), p = cruz(d, e2), det = dot(e1, p); if (Math.abs(det) < 1e-12) continue;
  const iv = 1 / det, s = sub(o, A), u = dot(s, p) * iv; if (u < 0 || u > 1) continue; const q = cruz(s, e1), v = dot(d, q) * iv; if (v < 0 || u + v > 1) continue; const tt = dot(e2, q) * iv; if (tt > 1e-6) tm = Math.min(tm, tt); } return tm; }
const separa = vs => { let m = Infinity, dentro = 0, n = 0; for (const p of vs) { const q = sub(p, CENTRO), l = lar(q), d = q.map(x => x / l), t = corta(CENTRO, d); if (!isFinite(t)) continue; n++; const s = t - l; if (s < m) m = s; if (s < 0) dentro++; } return { min: m, fuera: dentro, n }; };
const viejo = [], cabeza = [];
for (const nom of ['yelmo_cuenco', 'yelmo_nuca', 'yelmo_carrillera']) for (const v of N0.pz[nom]) viejo.push(N0.pos(v));
for (const nom of ['piel', 'ojol', 'ojor']) for (const v of N0.pz[nom]) { const p = N0.pos(v); if (p[1] > 1.49 && /^(head|neck)/.test(N0.j.huesos[N0.huesoDe(v)])) cabeza.push(p); }
const sv = separa(viejo), sc = separa(cabeza);
/* el nivel de lejos (36 huesos): su cabeza también queda dentro */
const N1 = cargaNivel('_lejos'), c1 = []; for (const v of N1.pz.piel) { const p = N1.pos(v); if (p[1] > 1.49 && /^(head|neck)/.test(N1.j.huesos[N1.huesoDe(v)])) c1.push(p); }
const s1 = separa(c1);
const cm = x => (x * 100).toFixed(1), mm = x => (x * 1000).toFixed(1);
console.log(`yelmo corintio (yelmo.js) · auditoría`);
console.log(`  triángulos: ${nt} (casco ${nCas}, cimera ${nt - nCas}) · tope 600 → ${nt <= 600 ? 'bien' : 'MAL'}`);
console.log(`  vértices: ${nv}`);
console.log(`  caras degeneradas: ${degen}`);
console.log(`  normales hacia fuera: casco ${(100 * fuera / nCas).toFixed(1)} %; cimera ${vol > 0 ? 'hacia fuera' : 'HACIA DENTRO'} (volumen ${(vol * 1e6).toFixed(0)} cm³)`);
console.log(`  aristas abiertas: ${abiertas.length} (previstas, el borde de abajo: ${previstas.length}; fuera de lo previsto: ${raras}); aristas de más de 2 caras: ${noMani}`);
console.log(`  tamaño (casco): ancho ${cm(mx[0] - mn[0])} cm · alto ${cm(mx[1] - mn[1])} cm · fondo ${cm(mx[2] - mn[2])} cm (con la cimera, alto ${cm(Math.max(...Array.from({ length: nv }, (_, v) => P[v * 3 + 1])) - mn[1])} cm)`);
console.log(`  yelmo viejo (cuenco, nuca, carrilleras; se pliega dentro de la cabeza a quien lleva el nuevo, no cuenta): ${sv.n} puntos bajo el casco, ${sv.fuera} por fuera (su cúpula era 9 cm más alta que el cráneo); separación mínima ${mm(sv.min)} mm`);
console.log(`  separación a la cabeza (fino): mínima ${mm(sc.min)} mm (${sc.n} puntos; por fuera: ${sc.fuera}) · nivel de lejos: mínima ${mm(s1.min)} mm (${s1.n}; por fuera: ${s1.fuera})`);
const ok = nt <= 600 && degen === 0 && fuera === nCas && vol > 0 && raras === 0 && noMani === 0 && sc.fuera === 0 && s1.fuera === 0;
console.log(ok ? 'APTO · yelmo' : 'NO APTO · yelmo');
process.exit(ok ? 0 : 1);
