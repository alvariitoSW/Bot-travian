/* AQVILA — OB-P1v10c · CA12 «marcha sin patinar» en el muro de hoplitas (gobierno/maquetas/muro/).
   node test/ob-p1-pies.test.mjs   → mide; código 1 si un pie apoyado patina más de 3 cm en un paso o la postura salta.
   Abre el choque de 30 s (?choque30=1&manual=1) con la cámara de lado a ras de suelo (la de MUR-10) y lo avanza cuadro a cuadro (1/30 s) del 0 al 11
   (la marcha y el paso de andar a empujar o golpear, que empieza hacia el segundo 8). En cada cuadro, de los 24 vivos más cercanos a la cámara,
   lee con window.__muro.HO.cuerpo(h) el talón y la punta de cada pie, la cadera y la cabeza en el mundo, como se pintan, y el giro del pecho.
   · Pie apoyado: el punto (talón o punta) a menos de 2,5 cm de su altura más baja sobre el suelo en dos cuadros seguidos, y bajando o subiendo
     a menos de 10 cm/s. Lo que se corre de lado
     mientras sigue apoyado se suma; cada apoyo es un paso. Cifra: ≤ 3 cm por paso.
   · Salto de postura: talón, punta, cadera o cabeza que se salen > 15 cm del camino que llevaban entre dos cuadros (su paso de este cuadro menos
     el del anterior), o el pecho que gira > 0,15 rad de un cuadro al siguiente. Cifra: 0.
   Fuera de la cuenta, y se dice: el que cae (caer) y el que recibe el tirón del golpe (un palmo en 0,05 s, a propósito: CA del duelo). */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const RAIZ = fileURLToPath(new URL('../', import.meta.url)), PUERTO = +(process.env.PUERTO || 8541), BASE = `http://127.0.0.1:${PUERTO}/`;
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
export const CAM_LADO = '13,0.5,0,0,1,0';   /* la cámara de MUR-10: de lado, a 0,5 m del suelo */
const SEG = +(process.env.SEG || 11), N = 24, FPS = 30;
const srv = spawn(process.execPath, [fileURLToPath(new URL('../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errores = 0, S;
try {
  const pg = await br.newPage({ viewport: { width: 844, height: 390 } });
  pg.on('console', x => { if (x.type() === 'error') { errores++; console.log('  [consola]', x.text().slice(0, 200)); } });
  pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 200)); });
  await pg.goto(BASE + 'gobierno/maquetas/muro/?choque30=1&manual=1&cam=' + CAM_LADO, { waitUntil: 'load' });
  await pg.waitForFunction(() => window.__muro && window.__muro.listo && window.__muro.HO, null, { timeout: 120000 });
  S = await pg.evaluate(({ n, N }) => {
    const M = window.__muro, HO = M.HO, G = M.g, S = {};
    for (let i = 0; i < n; i++) {
      M.cuadro(1 / 30); const B = G.B(), cam = G.camara.position;
      const cerca = B.hombres.filter(h => h.vivo && !h.fuera).map(h => [Math.hypot(h.x - cam.x, h.z - cam.z), h]).sort((a, b) => a[0] - b[0]).slice(0, N);
      for (const [, h] of cerca) { const o = HO.cuerpo(h); if (!o || Math.abs(o.t - B.t) > 1e-6) continue; const s = S[h.id] || (S[h.id] = []);
        const suelo = p => +(p[1] - G.H(p[0], p[2])).toFixed(4);
        s.push({ i, t: +B.t.toFixed(3), k: o.k, fam: o.fam, mez: o.mez, tiron: HO.tirado(h.id) > 0, vivo: h.vivo, p: ['talonL', 'puntaL', 'talonR', 'puntaR', 'cadera', 'cabeza'].map(k => [o[k][0], o[k][2], suelo(o[k])]), R: o.pecho, raiz: [o.raiz[0], o.raiz[2]], f: o.f, dbg: o.dbg, mov: [h.x, h.z] }); }
    }
    return S;
  }, { n: Math.round(SEG * FPS), N });
  await pg.close();
} finally { await br.close(); srv.kill(); }
if (process.env.VUELCA) (await import('node:fs')).writeFileSync(process.env.VUELCA, JSON.stringify(S));
/* ---- la cuenta ---- */
const NOM = ['talón izq.', 'punta izq.', 'talón der.', 'punta der.', 'cadera', 'cabeza'];
const ang = (A, B) => { const n = v => { const r = [0, 1, 2].map(c => Math.hypot(v[c], v[3 + c], v[6 + c])); return v.map((x, i) => x / r[i % 3]); }; const a = n(A), b = n(B); let tr = 0; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) tr += a[r * 3 + c] * b[r * 3 + c]; return Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2))); };
let pasos = 0, peor = { d: 0 }, malos = 0, saltos = [], fuera = 0, hombres = 0; const porClip = {};
for (const [id, s] of Object.entries(S)) {
  hombres++;
  const base = [0, 1, 2, 3].map(q => Math.min(...s.map(e => e.p[q][2])));
  for (let q = 0; q < 4; q++) { let run = null;
    const cierra = () => { if (run && run.n >= 3) { pasos++; (porClip[run.k] = porClip[run.k] || { pasos: 0, max: 0 }).pasos++; porClip[run.k].max = Math.max(porClip[run.k].max, run.d); if (run.d > 0.03) malos++; if (run.d > peor.d) peor = { d: run.d, id, pie: NOM[q], t: run.t, k: run.k }; } run = null; };
    for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i];
      if (b.i !== a.i + 1 || b.k.startsWith('caer') || b.tiron || a.tiron) { cierra(); continue; }
      const ap = e => e.p[q][2] - base[q] < 0.025, quieto = Math.abs(b.p[q][2] - a.p[q][2]) * FPS < 0.1;
      if (ap(a) && ap(b) && quieto) { if (!run) run = { d: 0, n: 1, t: a.t, k: b.k }; run.d += Math.hypot(b.p[q][0] - a.p[q][0], b.p[q][1] - a.p[q][1]); run.n++; } else cierra(); }
    cierra(); }
  for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i]; if (b.i !== a.i + 1) continue; if (b.k.startsWith('caer') || a.k.startsWith('caer') || a.tiron || b.tiron) { fuera++; continue; }
    /* el salto: lo que el punto se aparta del camino que llevaba (su paso de este cuadro menos el del anterior). Un pie que vuela a 4 m/s en la
       zancada no es un salto; uno que cambia de sitio de golpe, sí */
    const z = s[i - 2] && s[i - 2].i === a.i - 1 ? s[i - 2] : null;
    for (let q = 0; q < 6; q++) { const D = [0, 1, 2].map(c => b.p[q][c] - a.p[q][c] - (z ? a.p[q][c] - z.p[q][c] : 0)), d = Math.hypot(...D); if (z && d > 0.15) saltos.push({ id, t: b.t, que: NOM[q], cm: +(d * 100).toFixed(1), de: a.k, a: b.k }); }
    const g = ang(a.R, b.R); if (g > 0.15) saltos.push({ id, t: b.t, que: 'pecho', rad: +g.toFixed(3), de: a.k, a: b.k }); }
}
console.log(`CA12 · ${hombres} hombres medidos (los 24 más cercanos de cada cuadro, 0–${SEG} s), ${pasos} pasos apoyados`);
console.log(`  deslizamiento del pie apoyado: peor ${(peor.d * 100).toFixed(1)} cm por paso (${JSON.stringify(peor)}); pasos > 3 cm: ${malos}`);
for (const [k, v] of Object.entries(porClip)) console.log(`    ${k}: ${v.pasos} pasos, peor ${(v.max * 100).toFixed(1)} cm`);
console.log(`  saltos de postura (> 15 cm o > 0,15 rad entre dos cuadros): ${saltos.length}${saltos.length ? ' · p. ej. ' + JSON.stringify(saltos.slice(0, 6)) : ''}`);
console.log(`  fuera de la cuenta (caer o tirón del golpe): ${fuera} pares de cuadros`);
const ok = errores === 0 && pasos > 50 && malos === 0 && saltos.length === 0;
console.log(ok ? 'APTO · CA12' : `NO APTO · CA12 (errores de consola ${errores}, pasos ${pasos}, pasos que patinan ${malos}, saltos ${saltos.length})`);
process.exit(ok ? 0 : 1);
