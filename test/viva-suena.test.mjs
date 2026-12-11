/* AQVILA — VIVA-1 · CA1 y CA3 de gobierno/specs/BATALLA-VIVA.md: el choque de 30 s suena entero.
   node test/viva-suena.test.mjs   → mide; código 1 si no pasa.
   Abre ?choque30=1&manual=1, lo lleva cuadro a cuadro (1/30 s) sin pintar de 0 a 30 s y lee lo que apuntó la partitura (window.__muro.sonidos)
   y cada caído del motor (window.__muro.caen: evento 'cae' o B.forzar.mata del guion). Cifras:
   · ≥ 6 roles distintos de los seis momentos (calma, marcha, carga, choque, fragor, caida, aclamacion, huida) y ≥ 6 grupos del banco;
   · el grito de carga entre 0,8 y 1,8 s antes del choque; el choque entre 7 y 10 s; aclamación después del segundo 23;
   · cada caído con su caída o su quejido a ≤ 0,15 s (100 %);
   · ningún hueco > 1,0 s entre dos sonidos desde el segundo 8 (sin bucle de fondo; el silencio real del vídeo lo mide ffmpeg en el parte);
   · el choque suena más fuerte que la marcha (suma de volúmenes en su segundo frente a la media por segundo de 2–7 s);
   · 0 errores de consola. */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const RAIZ = fileURLToPath(new URL('../', import.meta.url)), PUERTO = +(process.env.PUERTO || 8571), BASE = `http://127.0.0.1:${PUERTO}/`;
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const srv = spawn(process.execPath, [fileURLToPath(new URL('../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errores = 0, mal = 0, R, VP, VS;
const bien = (ok, txt) => { console.log((ok ? 'bien ' : 'MAL  ') + txt); if (!ok) mal++; };
try {
  const pg = await br.newPage({ viewport: { width: 844, height: 390 } });
  pg.on('console', x => { if (x.type() === 'error') { errores++; console.log('  [consola]', x.text().slice(0, 200)); } });
  pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 200)); });
  await pg.goto(BASE + 'gobierno/maquetas/muro/?choque30=1&manual=1', { waitUntil: 'load' });
  await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 120000 });
  R = await pg.evaluate(() => {
    const M = window.__muro; M.pintar(false); let k = 0; while (M.reloj() < 30 && k++ < 2000) M.cuadro(1 / 30);
    return { sonidos: M.sonidos.map(s => ({ t: s.t, grupo: s.grupo, rol: s.rol, v: s.v })), caen: M.caen.slice(), fin: M.reloj() };
  });
  /* VIVA-7 · nunca silencio muerto: la batalla viva con el bot pasivo (tu muro quieto) corre 60 s sin pintar; la cama no se corta (una nota cada ≤ 9,5 s,
     las muestras duran 9 s) y Argos suena al acercarse. Con el bot sensato, el peán se encadena de la marcha al choque (≤ 4 s entre frases). */
  const viva = async (sem, bot, seg) => { await pg.goto(BASE + `gobierno/maquetas/muro/?batalla=1&manual=1&semilla=${sem}&bot=${bot}`, { waitUntil: 'load' });
    await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 120000 });
    return pg.evaluate(seg => { const M = window.__muro; M.pintar(false); const r0 = M.reloj(); let k = 0; while (M.reloj() - r0 < seg && k++ < 20000) M.cuadro(1 / 30); return M.sonidos.filter(s => s.t >= r0).map(s => ({ t: s.t - r0, grupo: s.grupo, rol: s.rol })); }, seg); };
  VP = await viva(2, 'pasivo', 60); VS = await viva(3, 'sensato', 45);
} finally { await br.close(); srv.kill(); }

const S = R.sonidos, MOMENTOS = ['calma', 'marcha', 'carga', 'choque', 'fragor', 'caida', 'aclamacion', 'huida'];
const roles = [...new Set(S.map(s => s.rol))].filter(r => MOMENTOS.includes(r)), grupos = [...new Set(S.map(s => s.grupo))];
console.log(`${S.length} sonidos en ${R.fin.toFixed(1)} s · roles: ${roles.join(', ')} · grupos: ${grupos.join(', ')}`);
bien(roles.length >= 6, `${roles.length} roles de los seis momentos (≥ 6)`);
bien(grupos.length >= 6, `${grupos.length} grupos del banco (≥ 6)`);
const primero = r => { const x = S.filter(s => s.rol === r).sort((a, b) => a.t - b.t)[0]; return x ? x.t : null; };
const tC = primero('choque'), tG = primero('carga');
bien(tC != null && tC >= 7 && tC <= 10, `choque a los ${tC != null ? tC.toFixed(2) : '—'} s (7–10)`);
bien(tG != null && tC != null && tC - tG >= 0.8 && tC - tG <= 1.8, `grito de carga ${tG != null && tC != null ? (tC - tG).toFixed(2) : '—'} s antes del choque (0,8–1,8)`);
bien(S.some(s => s.rol === 'aclamacion' && s.t >= 23), 'aclamación después del segundo 23');
bien(S.some(s => s.rol === 'marcha' && s.grupo === 'canto') && S.some(s => s.rol === 'marcha' && s.grupo === 'paso'), 'peán y pasos en la marcha');
/* CA3: cada caído con su sonido */
const sinSon = R.caen.filter(c => !S.some(s => s.rol === 'caida' && /caida|quejido|herido/.test(s.grupo) && Math.abs(s.t - c.t) <= 0.15));
bien(R.caen.length >= 5 && sinSon.length === 0, `${R.caen.length - sinSon.length} de ${R.caen.length} caídos con su caída o quejido a ≤ 0,15 s` + (sinSon.length ? ' · sin sonido: ' + sinSon.map(c => c.id + '@' + c.t.toFixed(2)).join(', ') : ''));
/* sin huecos desde el 8 */
const ts = S.map(s => s.t).filter(t => t >= 7).sort((a, b) => a - b); let hueco = 0, donde = 0;
for (let i = 1; i < ts.length; i++) if (ts[i] > 8 && ts[i] - ts[i - 1] > hueco) { hueco = ts[i] - ts[i - 1]; donde = ts[i - 1]; }
if (ts.length && 30 - ts[ts.length - 1] > hueco) { hueco = 30 - ts[ts.length - 1]; donde = ts[ts.length - 1]; }
bien(hueco <= 1.0, `hueco más largo desde el 8: ${hueco.toFixed(2)} s (a los ${donde.toFixed(1)} s; ≤ 1,0)`);
/* el choque, más fuerte que la marcha (suma de volúmenes al cuadrado: energía aproximada) */
const energia = (a, b) => S.filter(s => s.t >= a && s.t < b).reduce((q, s) => q + s.v * s.v, 0);
const eM = energia(2, 7) / 5, eC = tC != null ? energia(tC - 0.1, tC + 0.9) : 0, dB = 10 * Math.log10(eC / Math.max(eM, 1e-6));
bien(dB >= 8, `el segundo del choque suma ${dB.toFixed(1)} dB más que la media de la marcha (≥ 8; aproximado por volúmenes)`);
/* VIVA-7: sin silencio muerto en la batalla viva */
const maxHueco = (a, de, a2) => { const x = a.map(s => s.t).filter(t => t >= de && t <= a2).sort((p, q) => p - q); let m = 0; for (let i = 1; i < x.length; i++) m = Math.max(m, x[i] - x[i - 1]); return Math.max(m, x.length ? x[0] - de : a2 - de, x.length ? a2 - x[x.length - 1] : 0); };
const camaP = VP.filter(s => s.rol === 'cama'), camaS = VS.filter(s => s.rol === 'cama');
bien(maxHueco(camaP, 0, 60) <= 9.5 && maxHueco(camaS, 0, 45) <= 9.5, `cama (viento y murmullo) sin cortes en la pasiva (hueco ${maxHueco(camaP, 0, 60).toFixed(1)} s) y en la sensata (${maxHueco(camaS, 0, 45).toFixed(1)} s; ≤ 9,5)`);
bien(VP.filter(s => s.rol === 'enemigo').length >= 10, `Argos suena al acercarse con tu muro quieto: ${VP.filter(s => s.rol === 'enemigo').length} notas en 60 s (≥ 10)`);
const tCh = (VS.find(s => s.rol === 'choque') || { t: 37 }).t, pean = VS.filter(s => s.rol === 'marcha' && s.grupo === 'canto').map(s => s.t), aul = VS.filter(s => s.grupo === 'aulos');
bien(pean.length >= 8 && maxHueco(pean.map(t => ({ t })), pean[0], tCh - 4) <= 4.2 && aul.length >= 2, `peán encadenado: ${pean.length} frases, la mayor pausa ${maxHueco(pean.map(t => ({ t })), pean[0], tCh - 4).toFixed(1)} s (≤ 4,2) y ${aul.length} frases de aulós`);
bien(errores === 0, `${errores} errores de consola`);
console.log(mal ? `NO PASA · ${mal} fallos` : 'PASA · el choque de 30 s suena entero');
process.exit(mal ? 1 : 0);
