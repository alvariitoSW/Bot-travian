/* AQVILA — OB-P1v10d · CA24 «manos que empuñan» (y CA13, quién lleva el yelmo corintio) en el muro de hoplitas (gobierno/maquetas/muro/).
   node test/ob-p1-manos.test.mjs   → mide; código 1 si no pasa.
   Dos tomas, cuadro a cuadro (1/30 s), muestreando cada 0,5 s con window.__muro.manos(40): los 40 hombres más cercanos a la cámara que se
   pintan, medidos con las matrices que se pintan (tabla de huesos y mezcla de cuadros; soldados.js mideMano):
   · el duelo (?momento=rojo&vivo=1&manual=1), 10 s;   · el choque de 30 s (?choque30=1&manual=1), entero.
   Cifras (vivos con la lanza en la mano): palma derecha–eje del asta ≤ 2 cm en el 100 % de las muestras (0 astas sin mano); dedos cerrados
   ≥ 60° en las dos manos (índice, corazón y anular, respecto a la mano abierta); el aspis AGARRADO CON LA MANO (usuario, P5 = B, 05/12):
   la palma izquierda a ≤ 3 cm de la antilabé. La abrazadera (porpax) en el antebrazo ya no cuenta para APTO: se informa su cifra como dato. CA13: de esos 40, todos los de los niveles 0 y 1 llevan el corintio nuevo,
   y toda la 1.ª fila de Argos que se pinta en esos niveles. */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const RAIZ = fileURLToPath(new URL('../', import.meta.url)), PUERTO = +(process.env.PUERTO || 8547), BASE = `http://127.0.0.1:${PUERTO}/`;
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const srv = spawn(process.execPath, [fileURLToPath(new URL('../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errores = 0; const R = {};
const EXTRA = process.env.ASPIS ? '&aspis=1' : '';   /* ASPIS=1: con el arreglo del antebrazo a prueba (soldados.js) */
const TOMAS = [['duelo', 'momento=rojo&vivo=1&manual=1' + EXTRA, 10], ['choque', 'choque30=1&manual=1' + EXTRA, 30]];
try {
  for (const [nom, q, dur] of TOMAS) {
    const pg = await br.newPage({ viewport: { width: 844, height: 390 } });
    pg.on('console', x => { if (x.type() === 'error') { errores++; console.log('  [consola]', x.text().slice(0, 200)); } });
    pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 200)); });
    await pg.goto(BASE + 'gobierno/maquetas/muro/?' + q, { waitUntil: 'load' });
    await pg.waitForFunction(() => window.__muro && window.__muro.listo && window.__muro.manos, null, { timeout: 120000 });
    R[nom] = await pg.evaluate(dur => {
      const M = window.__muro, o = { muestras: 0, hombres: 0, sinMano: [], dedosMal: [], aspisMal: [], antiMal: [], peor: { palma: 0, dedosR: 999, dedosL: 999, aspis: 0, antilabe: 0 }, niveles: {}, yelmoCerca: 0, sinYelmo: [], argos: 0, argosSin: [] };
      M.pintar(false); const t0 = M.g.B().t;
      for (let s = 0; s <= dur / 0.5; s++) {
        if (s) for (let k = 0; k < 15; k++) M.cuadro(1 / 30);
        const L = M.manos(40), t = +(M.g.B().t - t0).toFixed(2); o.muestras++;
        for (const h of L) { if (!h) continue; o.niveles[h.nivel] = (o.niveles[h.nivel] || 0) + 1;
          if (h.nivel <= 1) { if (h.yelmo) o.yelmoCerca++; else o.sinYelmo.push({ t, id: h.id, nivel: h.nivel }); if (h.bando === 'b' && h.fila === 0) { o.argos++; if (!h.yelmo) o.argosSin.push({ t, id: h.id }); } }
          if (!h.vivo) continue; o.hombres++;
          const ej = { t, id: h.id, k: h.k, nivel: h.nivel };
          if (!(h.palmaAsta <= 2)) o.sinMano.push({ ...ej, cm: h.palmaAsta });
          if (!(h.dedosR >= 60 && h.dedosL >= 60)) o.dedosMal.push({ ...ej, R: h.dedosR, L: h.dedosL });
          if (!(h.aspis && h.aspis.cm <= 5)) o.aspisMal.push({ ...ej, cm: h.aspis && h.aspis.cm });
          if (!(h.antilabe <= 3)) o.antiMal.push({ ...ej, cm: h.antilabe });
          const p = o.peor; p.palma = Math.max(p.palma, h.palmaAsta); p.dedosR = Math.min(p.dedosR, h.dedosR); p.dedosL = Math.min(p.dedosL, h.dedosL); p.aspis = Math.max(p.aspis, h.aspis ? h.aspis.cm : 99); p.antilabe = Math.max(p.antilabe, h.antilabe); } }
      return o;
    }, dur);
    await pg.close();
  }
} finally { await br.close(); srv.kill(); }
let ok = errores === 0;
for (const [nom, o] of Object.entries(R)) {
  const pc = (mal, n) => (100 * (1 - mal / Math.max(1, n))).toFixed(1) + ' %';
  console.log(`${nom}: ${o.muestras} muestras, ${o.hombres} hombres·muestra vivos medidos (niveles ${JSON.stringify(o.niveles)})`);
  console.log(`  CA24 · palma–asta ≤ 2 cm: ${pc(o.sinMano.length, o.hombres)} (peor ${o.peor.palma} cm; astas sin mano ${o.sinMano.length})`);
  console.log(`  CA24 · dedos ≥ 60° en las dos manos: ${pc(o.dedosMal.length, o.hombres)} (peor: derecha ${o.peor.dedosR}°, izquierda ${o.peor.dedosL}°)`);
  console.log(`  dato (no cuenta, P5 = B) · porpax ≤ 5 cm del eje del antebrazo: ${pc(o.aspisMal.length, o.hombres)} (peor ${o.peor.aspis} cm) · CA24 · aspis agarrado: mano izquierda en la antilabé (≤ 3 cm): ${pc(o.antiMal.length, o.hombres)} (peor ${o.peor.antilabe} cm)`);
  console.log(`  CA13 · corintio en los cercanos (niveles 0 y 1): ${o.yelmoCerca}/${o.yelmoCerca + o.sinYelmo.length}; 1.ª fila de Argos: ${o.argos - o.argosSin.length}/${o.argos}`);
  for (const [k, L] of [['sin mano', o.sinMano], ['dedos', o.dedosMal], ['antilabé', o.antiMal], ['sin yelmo', o.sinYelmo], ['Argos sin yelmo', o.argosSin]]) if (L.length) console.log(`    ${k}: ${L.length}; p. ej.`, JSON.stringify(L.slice(0, 3)));
  ok = ok && o.hombres > 0 && !o.sinMano.length && !o.dedosMal.length && !o.antiMal.length && !o.sinYelmo.length && !o.argosSin.length;
}
console.log(errores ? `${errores} errores de consola` : 'sin errores de consola');
console.log(ok ? 'APTO · CA24 (y CA13)' : 'NO APTO · CA24 (y CA13)');
process.exit(ok ? 0 : 1);
