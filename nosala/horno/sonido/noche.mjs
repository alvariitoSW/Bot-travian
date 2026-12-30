// Graba un minuto de noche (y medio de día) con el módulo de verdad, sonido.js, dentro de Chromium y sin altavoces.
//   node noche.mjs carpeta [http://127.0.0.1:8140/nosala/index.html]   → noche.mp3 y dia.mp3, con el volumen de cada escena
import { createRequire } from 'node:module'; import { execFileSync, spawnSync } from 'node:child_process'; import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim() + '/')('playwright'), [, , sal = '.', url = 'http://127.0.0.1:8140/nosala/index.html'] = process.argv;
const graba = async ({ dur, cual }) => {
  const { sonido } = await import('./sonido.js'), ctx = new OfflineAudioContext(2, 48000 * dur, 48000), so = await sonido({ ctx, lee: async f => (await fetch('datos/' + f)).arrayBuffer() }), Q = []; let max = 0;
  const en = (t, n, o) => Q.push([t, n, o]), cam = (t, ...p) => { let i = 1; while (i < p.length - 1 && p[i][0] < t) i++; const [a, x] = p[i - 1], [b, y] = p[i]; return x + (y - x) * Math.max(0, Math.min(1, (t - a) / (b - a))) };
  // alguien anda de a a b: un paso cada «cada» segundos
  const anda = (n, t0, t1, cada, a, b, o = {}) => { for (let t = t0, i = 0; t < t1; t += cada * (.93 + .14 * Math.random()), i++) { const u = (t - t0) / (t1 - t0); en(t, n, { x: a[0] + (b[0] - a[0]) * u + (i % 2 - .5) * .2, y: 1.2, z: a[1] + (b[1] - a[1]) * u, ...o }) } };
  let amb, oye; const F = { fx: 0, fy: 1.3, fz: 0 }, tac = (t, x, z, tono, k = 2) => { for (let i = 0; i < k; i++) en(t + i * .31, 'piedra', { x, y: 6, z, tono }) }, J = [.4, 2.3];
  if (cual === 'noche') {
    oye = t => [J[0], 2.7, J[1], cam(t, [0, 3.1], [9, 3.1], [11, 1.2], [17, .6], [19, 3.3], [25.5, 3.3], [26.3, .2], [32, .1], [33.5, 2.9], [42.6, 2.9], [43.3, .1], [51, .2], [55, 2.6], [60, 2.8])];
    amb = t => ({ ...F, fuego: cam(t, [0, .8], [30, .62], [36.3, .55], [37, .14], [46, .12], [47, .42], [60, .1]), mar: .42, viento: .28, nube: cam(t, [33, 0], [38, 1], [49, 1], [53, 0]), tension: cam(t, [8, 0], [18, .5], [26, .8], [32, .6], [38, 1], [47, 1], [51, 0]), alba: cam(t, [50, 0], [56, 1]) });
    tac(3.6, -15, 20, 1); tac(7.1, 17, 16, .9); tac(9.4, -15, 20, 1, 1);                                                    // 1. las piedras
    anda('patas', 11.2, 16.4, .47, [13, 3], [7, 9]); en(12.6, 'paso', { x: .4, y: 1.2, z: 2.3 }); en(13.2, 'paso', { x: .5, y: 1.2, z: 2.5 }); en(16.9, 'siseo', { x: 7, y: 1.6, z: 9 });
    anda('paso_e', 18.6, 24.8, .74, [-3, 14.5], [-.6, 6]); en(25.0, 'jadeo', { x: -.6, y: 2.7, z: 5.6 });                       // 3. por la espalda
    anda('corre_e', 26.4, 28.5, .27, [9, 13], [2.2, 6.2]); en(27.6, 'grito_e', { x: 4, y: 2.8, z: 8 }); en(28.6, 'arrastra', { x: 2, y: 1.2, z: 6, vol: .8 }); anda('paso_e', 28.4, 31.6, .62, [-8, -5], [-2, -2.4]); en(31.4, 'jadeo', { x: -1.8, y: 2.7, z: -2.2 }); // 4. el amago
    for (let t = 29.4; t < 42.5; t += cam(t, [29, .95], [42, .72])) en(t, 'latido', { vol: cam(t, [29, .4], [42, 1]) });
    anda('patas', 33.2, 34.8, .4, [6, -5], [3, -3]); en(35.0, 'coge', { x: 3, y: 1.2, z: -3 }); en(35.4, 'arrastra', { x: 3.6, y: 1.2, z: -3.4 }); en(36.4, 'arena_fuego', { x: 0, y: 1.3, z: 0 }); en(37.6, 'siseo', { x: -9, y: 1.6, z: 7 }); tac(39.0, -15, 20, 1); // 5. la leña y la arena
    anda('corre_e', 41.3, 43.0, .25, [-2, 13], [.2, 3.9]); en(42.9, 'grito_e', { x: .3, y: 2.8, z: 3.9 }); en(43.4, 'escudo', { x: .4, y: 2.4, z: 2.8 }); en(43.9, 'corre', { x: .4, y: 1.2, z: 2.2 }); en(44.4, 'tajo', { x: .5, y: 2.4, z: 2.8 }); en(44.55, 'carne', { x: .4, y: 2.4, z: 3.5 }); en(44.7, 'quejido_e', { x: .4, y: 2.6, z: 3.7 }); en(45.3, 'grito_e', { x: -2, y: 2.7, z: 3, tono: 1.22 }); en(45.6, 'herida', {}); en(46.2, 'coge', { x: .3, y: 1.3, z: 1 }); en(46.7, 'tizon', { x: .5, y: 2.3, z: 2.8 }); en(47.3, 'tizon', { x: .6, y: 2.3, z: 2.8 }); en(47.1, 'cae', { x: .6, y: 1.2, z: 4.2 }); anda('corre_e', 47.8, 50.5, .27, [1, 5], [6, 17]);
    tac(51.8, -18, 26, 1); en(53.4, 'paso', { x: .4, y: 1.2, z: 2.2 }); en(54.1, 'paso', { x: .5, y: 1.2, z: 1.9 }); en(56.0, 'lena', { x: 0, y: 1.3, z: 0, vol: .7 });
  } else {
    const P = t => [0, cam(t, [0, 3], [6, -5], [12, -12], [18, -17], [30, -3])]; oye = t => [P(t)[0], 2, P(t)[1], cam(t, [0, 3.1], [17, 3.0], [20, .3], [30, .2])];
    amb = t => ({ dia: 1, viento: .3, mar: cam(t, [0, .5], [12, 1], [20, 1], [30, .55]) }); for (let t = .5; t < 29; t += t > 20 && t < 28 ? .33 : t > 12 && t < 18 ? .62 : .54) { const z = P(t)[1], n = t < 6 ? 'paso' : t < 10 ? 'mojado' : t < 13 ? 'agua' : t < 18 ? 'vadea' : t < 20 ? 'agua' : 'corre'; en(t, n, { x: 0, y: .3, z }); if (n === 'corre') en(t + .02, 'arma', { x: 0, y: 1.2, z }) }
  }
  Q.sort((a, b) => a[0] - b[0]); so.oyente(...oye(0)); so.ambiente(amb(0)); const paso = 1 / 40; let q = 0;
  for (let i = 1; i * paso < dur; i++) { const t = i * paso; ctx.suspend(t).then(() => { so.oyente(...oye(t)); so.ambiente(amb(t)); while (q < Q.length && Q[q][0] <= t) { so.pon(Q[q][1], Q[q][2]); q++ } max = Math.max(max, so.voces()); ctx.resume() }) }
  const b = await ctx.startRendering(), n = b.length, o = new Int16Array(n * 2), a = b.getChannelData(0), c = b.getChannelData(1); for (let i = 0; i < n; i++) { o[2 * i] = Math.max(-1, Math.min(1, a[i])) * 32767; o[2 * i + 1] = Math.max(-1, Math.min(1, c[i])) * 32767 }
  let s = ''; const u = new Uint8Array(o.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return { max, s: btoa(s) }
};
const nav = await chromium.launch(), p = await nav.newPage(); p.on('pageerror', e => console.log('ERROR', e.message)); p.on('console', m => m.type() === 'error' && console.log('·', m.text())); await p.goto(url);
for (const [cual, dur, esc] of [['noche', 60, { 'calma y piedras': [0, 11], 'la rastrera ronda': [11, 18], 'pasos a la espalda': [18, 26], 'el amago': [26, 33], 'leña, arena y nube': [33, 41], ataque: [41, 50], amanece: [51, 60], TODO: [0, 60] }], ['dia', 30, { 'arena seca': [0, 6], 'mojado y agua': [6, 13], vadea: [13, 18], corre: [20, 30], TODO: [0, 30] }]]) {
  const r = await p.evaluate(graba, { dur, cual }), f = `${sal}/${cual}.pcm`, E = ['-hide_banner', '-nostats', '-f', 's16le', '-ar', '48000', '-ac', '2']; writeFileSync(f, Buffer.from(r.s, 'base64')); console.log(`\n${cual}: como mucho ${r.max} voces a la vez`);
  for (const [n, [a, b]] of Object.entries(esc)) { const t = spawnSync('ffmpeg', [...E, '-ss', a, '-t', b - a, '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'].map(String), { encoding: 'utf8' }).stderr.split('Summary')[1]; console.log(n.padEnd(22), /I:\s+(\S+)/.exec(t)[1], 'LUFS · pico', /Peak:\s+(\S+)/.exec(t)[1], 'dB') }
  spawnSync('ffmpeg', ['-y', ...E, '-i', f, '-c:a', 'libmp3lame', '-b:a', '160k', `${sal}/${cual}.mp3`]) }
await nav.close();
