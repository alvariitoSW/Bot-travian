/* AQVILA — maqueta «colina»: la batalla de la maqueta dibujada, con los soldados del juego.
   Reglas: las de gobierno/estudios/MAQUETA-batalla.html (contras, moral por motivos, cansancio, augurio y devotio).
   Cuerpo: modelos de 0 A.D. (CC BY-SA 3.0) con su animación horneada (js/gfx/units.js) y sonidos de assets/sonido.
   No toca el juego: solo lee js/gfx/units.js y js/gfx/models.js. */
import { THREE } from '../../../js/gfx/models.js';
import { loadUnit, instancedGeometry, unitMaterialReal, frameOf, frameOnce, UNIT_SCALE } from '../../../js/gfx/units.js';

const $ = id => document.getElementById(id);

/* En la página publicada no se sirven archivos .bin: allí cada modelo va en base64 (<nombre>.bin.b64.txt). */
const fetch0 = window.fetch.bind(window);
window.fetch = async (url, o) => {
  const r = await fetch0(url, o).catch(() => null);
  if ((r && r.ok) || typeof url !== 'string' || !url.endsWith('.bin')) return r || fetch0(url, o);
  const tx = await (await fetch0(url + '.b64.txt')).text(), b = atob(tx.trim()), a = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return new Response(a.buffer);
};

/* ---------- reglas (tablas) ---------- */
const K = {
  pike: { n: 'Piqueros', key: 'falange', sp: 1.5, atk: 1.0, def: 1.7, cols: 20, gap: 1.0, flk: 2.3, vsCav: 2.4 },
  hop: { n: 'Hoplitas', key: 'hoplitas', sp: 1.8, atk: 1.15, def: 1.35, cols: 16, gap: 1.0, flk: 1.7, vsCav: 1.6 },
  vel: { n: 'Vélites', key: 'velites', sp: 2.7, atk: .45, def: .6, cols: 15, gap: 1.4, flk: 1.3, rng: 42, ratk: 1.0 },
  ehop: { n: 'Hoplitas', key: 'hoplitas', sp: 1.8, atk: 1.15, def: 1.35, cols: 16, gap: 1.0, flk: 1.7, vsCav: 1.6 },
  cav: { n: 'Jinetes', key: 'jinetes', sp: 4.6, atk: 1.35, def: .9, cols: 10, gap: 1.8, flk: 1.3, horse: 1 },
  sli: { n: 'Honderos', key: 'honderos', sp: 2.7, atk: .4, def: .55, cols: 15, gap: 1.4, flk: 1.3, rng: 48, ratk: 1.05 }
};
const COL = ['#b8261d', '#3d5873'], OFI = '#e0b040';
const ranged = u => !!u.k.rng, melee = u => !u.k.rng;
const contra = (a, b) => { let m = 1; if (a.k.vsCav && b.k.horse) m *= a.k.vsCav; if (a.k.horse && ranged(b)) m *= 2.2; if (ranged(a)) m *= .8; return m; };
const rc = b => b.t === 'pike' ? 1.4 : (b.t === 'hop' || b.t === 'ehop') ? .6 : 1;

let seed = 7, U = [], L = [], corpses = [], shots = [], fx = [], t = 0, running = false, spd = 1, view = 'colina', sel = null, used = {}, over = null, banner = null, mark = null, acc = 0, stats = {}, met = {};
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const mk = (side, t2, name, x, y, men) => {
  const j = []; for (let i = 0; i < men; i++) j.push([rnd() - .5, rnd() - .5, rnd() * 6.283, rnd()]);
  return { side, t: t2, k: K[t2], name, x, y, d: { x: 0, y: side ? 1 : -1 }, men, men0: men, moral: 68 + rnd() * 8, fat: 0, st: 'idle', gx: null, gy: null, tgt: null, hold: false, run: false, chg: 0, lastFlank: -99, rT: 0, j, last: -99, dealt: 0, recv: 0, lost: 0, wp: null, tired: 0, id: U.length, eng: [], lastLog: -99 };
};
const alive = u => u.st !== 'gone';
const able = u => u.st !== 'gone' && u.st !== 'rout';
const depth = u => Math.max(1, Math.ceil(Math.max(1, Math.round(u.men)) / u.k.cols)) * u.k.gap;
const width = u => Math.min(u.k.cols, Math.max(1, Math.round(u.men))) * u.k.gap;
const inBox = (u, px, py, m) => { const dx = px - u.x, dy = py - u.y, f = dx * u.d.x + dy * u.d.y, r = dx * -u.d.y + dy * u.d.x; return Math.abs(f) < depth(u) / 2 + m && Math.abs(r) < width(u) / 2 + m; };
const pts = u => { const hd = depth(u) / 2, hw = width(u) / 2, o = []; for (const f of [-hd, 0, hd]) for (const r of [-hw, 0, hw]) o.push([u.x + u.d.x * f - u.d.y * r, u.y + u.d.y * f + u.d.x * r]); return o; };
const touch = (a, b) => pts(b).some(p => inBox(a, p[0], p[1], 1)) || pts(a).some(p => inBox(b, p[0], p[1], 1));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const log = (txt, c) => { L.unshift({ t, txt, c }); if (L.length > 60) L.pop(); $('log').innerHTML = L.slice(0, 30).map(l => `<li class="${l.c || ''}"><b>${fmt(l.t)}</b>${l.txt}</li>`).join(''); };
const cnt = k => { stats[k] = (stats[k] || 0) + 1; };
const say = txt => { banner = { txt, t: 2.4 }; };

/* ---------- sonido: los de assets/sonido ---------- */
const SND = { paso: 4, escudo: 4, hierro: 4, grito: 5, herido: 5, caida: 3, cuerno: 2, clamor: 1, panico: 3, aclamacion: 1, canto: 1, coro: 1, orden: 1, vuelo: 3, lucha: 1 };
let AC = null, MS = null, sOn = true, buf = {}, loopN = null, loopG = null, lastClang = 0;
async function audio() {
  if (AC) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); MS = AC.createGain(); MS.gain.value = .8; MS.connect(AC.destination); } catch (e) { AC = null; return; }
  const jobs = []; for (const [k, n] of Object.entries(SND)) for (let i = 1; i <= n; i++) jobs.push(fetch(`assets/sonido/${k}${i}.mp3`).then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).then(d => { (buf[k] = buf[k] || []).push(d); }).catch(() => {}));
  await Promise.all(jobs);
  if (buf.lucha) { loopN = AC.createBufferSource(); loopN.buffer = buf.lucha[0]; loopN.loop = true; loopG = AC.createGain(); loopG.gain.value = 0; loopN.connect(loopG).connect(MS); loopN.start(); }
}
const play = (k, g = 1, rate = 1) => { if (!AC || !sOn || !buf[k]) return; const s = AC.createBufferSource(); s.buffer = buf[k][Math.floor(Math.random() * buf[k].length)]; s.playbackRate.value = rate * (0.92 + Math.random() * .16); const gn = AC.createGain(); gn.gain.value = g; s.connect(gn).connect(MS); s.start(); };

/* ---------- simulación (igual que la maqueta dibujada) ---------- */
const nearest = (u, f) => { let b = null, bd = 1e9; for (const v of U) if (v.side !== u.side && able(v) && (!f || f(v))) { const d = dist(u, v); if (d < bd) { bd = d; b = v; } } return b; };
const turnTo = (u, x, y, dt) => { const dx = x - u.x, dy = y - u.y, l = Math.hypot(dx, dy); if (l < .5) return; const tx = dx / l, ty = dy / l; const rate = (u.t === 'pike' ? .5 : u.k.horse ? 2 : 1) * dt; const nx = u.d.x + (tx - u.d.x) * Math.min(1, rate * 2), ny = u.d.y + (ty - u.d.y) * Math.min(1, rate * 2); const n = Math.hypot(nx, ny) || 1; u.d = { x: nx / n, y: ny / n }; };
const rout = (u, why) => {
  if (u.st === 'rout' || u.st === 'gone') return; u.st = 'rout'; u.run = false; u.hold = false; u.rT = 0;
  log(`${u.name} rompen y huyen: ${why}.`, u.side ? 'g' : 'm'); say(`${u.name}: ¡huyen!`); play('panico', .9); cnt(u.side ? 'enemyRout' : 'ownRout');
  for (const v of U) if (v !== u && v.side === u.side && able(v) && dist(u, v) < 60) { v.moral -= 12; log(`${v.name} ven huir a ${u.name}: −12 de moral.`, v.side ? 'g' : 'm'); cnt('contagio' + v.side); }
};
const ai = () => {
  for (const u of U) {
    if (!able(u)) continue;
    if (u.side === 1) {
      if (t < 4 && !ranged(u)) continue;
      if (u.k.horse) {
        const tv = U.find(v => v.side === 0 && v.t === 'vel' && able(v)); let tg = tv;
        if (!tg) tg = U.filter(v => v.side === 0 && able(v)).sort((a, b) => (b.eng.length - a.eng.length) || (dist(u, a) - dist(u, b)))[0];
        if (tg && u.tgt !== tg) { u.tgt = tg; u.wp = t < 20 ? { x: Math.max(60, tg.x + 30), y: tg.y - 10 } : null; }
      } else if (ranged(u)) u.tgt = nearest(u);
      else if (!u.tgt || !able(u.tgt)) u.tgt = nearest(u, v => melee(v)) || nearest(u);
    } else {
      if (!u.tgt && u.gx === null && !u.hold) { const e = nearest(u); if (e && dist(u, e) < 16 + depth(e)) u.tgt = e; }
      if (ranged(u) && !u.tgt) { const e = nearest(u); u.shootAt = e && dist(u, e) < u.k.rng ? e : null; }
    }
  }
};
function step(dt) {
  t += dt; if (banner && banner.t < 99) banner.t -= dt;
  if (Math.round(t * 10) % 5 === 0) ai();
  for (const u of U) { u.eng = []; u.dealt = 0; u.recv = 0; }
  for (const a of U) if (alive(a)) for (const b of U) if (b.side !== a.side && alive(b) && b.id > a.id && touch(a, b)) {
    a.eng.push(b); b.eng.push(a); const key = a.id + '-' + b.id;
    if (!met[key] && able(a) && able(b)) { met[key] = 1; const o = a.side ? b : a, e = a.side ? a : b; log(`${o.name} chocan con ${e.name}.`, ''); play('escudo', 1); play('grito', .8); fx.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, t0: t }); }
  }
  for (const u of U) {
    if (!alive(u)) continue;
    if (u.st === 'rout') { u.rT += dt; u.y += (u.side ? -1 : 1) * u.k.sp * 1.35 * dt; u.d = { x: 0, y: u.side ? -1 : 1 }; if (Math.abs(u.y) > 95) { u.st = 'gone'; log(`${u.name} dejan el campo.`, u.side ? 'g' : 'm'); } continue; }
    if (u.eng.some(able)) { u.st = 'fight'; if (u.run && u.chg <= 0) { u.chg = 2.5; u.run = false; log(`${u.name}: ¡carga! El choque derriba a la primera fila.`, u.side ? 'm' : 'g'); play('grito', 1); play('escudo', 1); cnt('carga' + u.side); } continue; }
    let gx = null, gy = null;
    if (ranged(u)) {
      const th = nearest(u, v => melee(v));
      if (th && dist(u, th) < 14 + depth(th)) { gx = u.x + (u.x - th.x); gy = u.y + (u.y - th.y) + (u.side ? -12 : 12); u.run = true; }
      else { const e = u.tgt && able(u.tgt) ? u.tgt : null; if (e && dist(u, e) > u.k.rng * .85) { gx = e.x; gy = e.y; } else if (u.gx !== null) { gx = u.gx; gy = u.gy; } }
    } else if (u.tgt && able(u.tgt)) { if (u.wp) { gx = u.wp.x; gy = u.wp.y; if (Math.hypot(u.x - gx, u.y - gy) < 6) u.wp = null; } else { gx = u.tgt.x; gy = u.tgt.y; } }
    else if (u.gx !== null) { gx = u.gx; gy = u.gy; if (Math.hypot(u.x - gx, u.y - gy) < 1.5) { u.gx = null; u.gy = null; } }
    if (u.hold || gx === null) { u.st = 'idle'; u.run = ranged(u) ? false : u.run; u.fat = Math.max(0, u.fat - (u.hold ? 1.8 : 1.3) * dt); if (u.tgt && ranged(u)) turnTo(u, u.tgt.x, u.tgt.y, dt); continue; }
    u.st = 'move'; turnTo(u, gx, gy, dt); const l = Math.hypot(gx - u.x, gy - u.y) || 1; const sp = u.k.sp * (u.run ? 1.6 : 1) * (1 - u.fat / 260);
    const mv = Math.min(l, sp * dt); u.x += (gx - u.x) / l * mv; u.y += (gy - u.y) / l * mv; u.fat = Math.min(100, u.fat + (u.run ? 1.3 : .45) * dt);
  }
  for (const a of U) for (const b of U) if (a !== b && a.side === b.side && able(a) && able(b) && !a.eng.length) { const d = dist(a, b), m = (width(a) + width(b)) / 2 * .8; if (d < m && d > 0) { a.x += (a.x - b.x) / d * (m - d) * .1; a.y += (a.y - b.y) / d * (m - d) * .1; } }
  for (const a of U) {
    if (!alive(a) || a.st === 'rout') continue;
    for (const b of a.eng) {
      if (!alive(b)) continue;
      const rx = a.x - b.x, ry = a.y - b.y, rl = Math.hypot(rx, ry) || 1, dot = (rx * b.d.x + ry * b.d.y) / rl;
      let fl = 1;
      if (b.st !== 'rout') {
        if (dot < -.45) { fl = b.k.flk * 1.3; if (t - b.lastFlank > 9) { b.lastFlank = t; b.moral -= 22; log(`${b.name}, ¡por la espalda! ${a.name} les caen detrás: −22.`, b.side ? 'g' : 'm'); say('¡Por la espalda!'); cnt('espalda' + b.side); play('grito', 1); } }
        else if (dot < .45) { fl = b.k.flk; if (t - b.lastFlank > 9) { b.lastFlank = t; b.moral -= 14; log(`${b.name}: flanco pillado por ${a.name}: −14.`, b.side ? 'g' : 'm'); say('¡Flanco pillado!'); cnt('flanco' + b.side); play('grito', .9); } }
      } else fl = 1.6;
      const ff = 1 - a.fat / 200, ch = a.chg > 0 ? 1.9 : 1, reach = (a.t === 'pike' && dot > .45) ? 1.15 : 1;
      const dmg = .075 * a.k.atk * Math.sqrt(Math.max(1, a.men)) * contra(a, b) * fl * ff * ch * reach / (b.k.def * (b.hold ? 1.25 : 1)) * dt;
      b.men -= dmg; b.lost += dmg; b.recv += dmg; a.dealt += dmg; if (b.st !== 'rout') b.moral -= dmg / b.men0 * 100 * 1.05;
      if (contra(a, b) > 1.5 && rnd() < dt * .15) { log(a.k.horse ? `${a.name} destrozan a ${b.name}: el jinete gana al tirador.` : `${a.name} clavan a ${b.name}: la lanza gana al caballo.`, a.side ? 'm' : 'g'); cnt('contra' + a.side); }
      while (b.lost >= 1) { b.lost -= 1; const p = pts(b), pp = p[Math.floor(rnd() * 9)]; corpses.push({ x: (pp[0] + b.x) / 2 + rx / rl * depth(b) * .35 + (rnd() - .5) * 3, y: (pp[1] + b.y) / 2 + ry / rl * depth(b) * .35 + (rnd() - .5) * 3, side: b.side, key: b.k.key, r: rnd() * 6.28, t0: t }); if (corpses.length > 300) corpses.shift(); if (rnd() < .5) play(rnd() < .5 ? 'herido' : 'caida', .5); }
      if (rnd() < dt * 2.2) fx.push({ x: (a.x + b.x) / 2 + (rnd() - .5) * width(b) * .7, y: (a.y + b.y) / 2 + (rnd() - .5) * 3, t0: t });
    }
    a.fat = Math.min(100, a.fat + (a.eng.length ? .85 * dt : 0)); if (a.chg > 0) a.chg -= dt;
  }
  for (const u of U) {
    if (!able(u) || !ranged(u) || u.eng.length) continue;
    const e = (u.tgt && able(u.tgt) ? u.tgt : null) || u.shootAt; if (!e || !able(e) || dist(u, e) > u.k.rng) continue;
    turnTo(u, e.x, e.y, dt); if (t - u.last < 3) continue; u.last = t;
    const k = .028 * u.men * u.k.ratk * rc(e) * (1 - u.fat / 220) / (e.hold && (e.t === 'hop' || e.t === 'ehop') ? 1.5 : 1);
    e.men -= k; e.lost += k; e.moral -= k / e.men0 * 100;
    for (let i = 0; i < 14; i++) shots.push({ x0: u.x + (rnd() - .5) * width(u), y0: u.y, x1: e.x + (rnd() - .5) * width(e), y1: e.y + (rnd() - .5) * depth(e), t0: t + .6 + rnd() * .4 });
    while (e.lost >= 1) { e.lost -= 1; corpses.push({ x: e.x + (rnd() - .5) * width(e), y: e.y + (rnd() - .5) * depth(e), side: e.side, key: e.k.key, r: rnd() * 6.28, t0: t }); }
    if (t - u.lastLog > 14) { u.lastLog = t; log(`${u.name} hostigan a ${e.name}${e.t === 'pike' ? ': sin escudo grande, las piedras duelen' : ''}.`, u.side ? 'm' : 'g'); cnt('tiro' + u.side); }
    setTimeout(() => play('vuelo', .6), 600);
  }
  for (const u of U) {
    if (!able(u)) continue;
    if (u.eng.length) { if (u.dealt > u.recv * 1.3) u.moral += .35 * dt; else if (u.recv > u.dealt * 1.3) u.moral -= .25 * dt; }
    if (u.fat > 70) { u.moral -= .12 * dt; if (!u.tired) { u.tired = 1; log(`${u.name}, agotados: pegan más flojo.`, u.side ? 'g' : 'm'); cnt('cansancio' + u.side); } } else if (u.fat < 50) u.tired = 0;
    u.moral = Math.min(100, u.moral);
    if (u.men < u.men0 * .22) rout(u, 'quedan muy pocos'); else if (u.moral < 12) rout(u, 'la moral se ha hundido');
  }
  for (const u of U) if (alive(u) && u.men < 2) u.st = 'gone';
  if (!over) {
    const eo = U.filter(u => u.side === 1 && able(u)).length, oo = U.filter(u => u.side === 0 && able(u)).length;
    if (!eo || !oo || t > 240) {
      const sum = s => U.filter(u => u.side === s).reduce((a, u) => a + Math.max(0, u.men), 0);
      const win = !eo ? 1 : !oo ? 0 : (sum(0) > sum(1) ? 1 : 0);
      over = { win, t }; running = false; $('bGo').textContent = 'Empezar'; play('cuerno', 1); play(win ? 'aclamacion' : 'panico', 1);
      const lost = s => U.filter(u => u.side === s).reduce((a, u) => a + u.men0 - Math.max(0, u.men), 0);
      const why = []; if (stats.contra0) why.push('tus contras funcionaron'); if (stats.flanco1 || stats.espalda1) why.push('les pillaste un flanco'); if (stats.contagio1) why.push('su huida contagió a los vecinos'); if (stats.flanco0 || stats.espalda0) why.push('te pillaron un flanco'); if (stats.contra1) why.push('sus jinetes cazaron a tus tiradores'); if (stats.cansancio0) why.push('tus hombres se agotaron');
      log(`${win ? 'VICTORIA' : 'DERROTA'} en ${fmt(t)}. Caídos: ${Math.round(lost(0))} tuyos, ${Math.round(lost(1))} suyos. ${why.length ? 'Por qué: ' + why.slice(0, 3).join('; ') + '.' : ''}`, win ? 'g' : 'm');
      say(win ? '¡Victoria!' : 'Derrota'); banner.t = 9999;
    }
  }
  shots = shots.filter(s => t - s.t0 < .9); fx = fx.filter(f => t - f.t0 < 2.4);
}
const eachMan = (u, cb) => {
  const n = Math.max(0, Math.round(u.men)); if (!n) return; const cols = Math.min(u.k.cols, n), hd = depth(u) / 2, gp = u.k.gap, px = -u.d.y, py = u.d.x;
  for (let i = 0; i < n; i++) {
    const jj = u.j[i], c = i % cols, r = Math.floor(i / cols); const lr = (c - (cols - 1) / 2) * gp + jj[0] * .25; let lf = hd - r * gp - gp / 2 + jj[1] * .25;
    if (u.st === 'fight' && r < 2) lf += Math.sin(t * 5 + jj[2]) * .18;
    let x = u.x + u.d.x * lf + px * lr, y = u.y + u.d.y * lf + py * lr;
    if (u.st === 'rout') { x += jj[0] * u.rT * 3.5; y += jj[1] * u.rT * 2 + (u.side ? -1 : 1) * jj[3] * u.rT * 1.5; }
    cb(x, y, jj, r, i);
  }
};
const officerPos = u => { const b = depth(u) / 2 + 1.6; return { x: u.x - u.d.x * b, y: u.y - u.d.y * b }; };

/* ---------- escena 3D ---------- */
const stage = $('stage'), glc = $('gl'), hud = $('hud'), hx = hud.getContext('2d');
let R;
try { R = new THREE.WebGLRenderer({ canvas: glc, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('load').textContent = 'Este navegador no puede abrir la escena en 3D.'; throw e; }
R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.1; R.outputColorSpace = THREE.SRGBColorSpace;
const S = new THREE.Scene(); S.background = new THREE.Color('#b9cbd6'); S.fog = new THREE.Fog('#c9d3cf', 90, 330);
const C = new THREE.PerspectiveCamera(50, 1, .3, 900);
S.add(new THREE.HemisphereLight('#fff6e0', '#4a5a30', 1.6)); const sun = new THREE.DirectionalLight('#fff4dd', 2.6); sun.position.set(-40, 80, 30); S.add(sun);
const gtex = new THREE.TextureLoader().load('assets/static/terr_grass.webp', tx => { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(160, 160); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; tx.needsUpdate = true; });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshLambertMaterial({ map: gtex, color: '#c9d6a6' })); ground.rotation.x = -Math.PI / 2; S.add(ground);
{ const hm = new THREE.MeshLambertMaterial({ color: '#7f9160' }); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, r = 230 + (i % 3) * 40, h = new THREE.Mesh(new THREE.SphereGeometry(60 + (i % 4) * 18, 16, 8), hm); h.position.set(Math.cos(a) * r, -40 + (i % 3) * 8, Math.sin(a) * r); h.scale.y = .45; S.add(h); } }
const ring = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 48), new THREE.MeshBasicMaterial({ color: '#ffe39a', transparent: true, opacity: .85, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = .06; S.add(ring);
const goal = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.9, 32), new THREE.MeshBasicMaterial({ color: '#ffe39a', transparent: true, opacity: .8, side: THREE.DoubleSide })); goal.rotation.x = -Math.PI / 2; goal.position.y = .07; S.add(goal);
const MAXSHOT = 400, shotGeo = new THREE.BufferGeometry(); shotGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAXSHOT * 3), 3));
const shotPts = new THREE.Points(shotGeo, new THREE.PointsMaterial({ color: '#2a2018', size: .22 })); shotPts.frustumCulled = false; S.add(shotPts);
const dustTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(210,190,150,.8)'); gr.addColorStop(1, 'rgba(210,190,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const dust = []; for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; S.add(s); dust.push(s); }

const meshes = new Map(), offi = new Map(), dead = new Map();
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(UNIT_SCALE, UNIT_SCALE, UNIT_SCALE), YAX = new THREE.Vector3(0, 1, 0);
const units = {};
const mkMesh = (key, color, cap) => { const un = units[key]; const m = new THREE.InstancedMesh(instancedGeometry(un, cap), unitMaterialReal(un, color), cap); m.frustumCulled = false; m.count = 0; S.add(m); return m; };
function buildMeshes() {
  for (const m of [...meshes.values(), ...offi.values(), ...dead.values()]) { S.remove(m); m.geometry.dispose(); }
  meshes.clear(); offi.clear(); dead.clear();
  for (const u of U) { meshes.set(u, mkMesh(u.k.key, COL[u.side], u.men0)); if (!u.side) offi.set(u, mkMesh(u.k.key, OFI, 1)); }
  for (const key of new Set(U.map(u => u.k.key))) for (const s of [0, 1]) dead.set(key + s, mkMesh(key, COL[s], 200));
}
const put = (m, i, x, y, rot, frame, lay) => {
  Q.setFromAxisAngle(YAX, rot); V.set(x, 0, y); M4.compose(V, Q, SC); m.setMatrixAt(i, M4); m.geometry.attributes.aFrame.array[i] = frame;
};
const clipFor = (u, row, jj) => {
  const c = units[u.k.key].clips, ph = jj[2] / 6.283;
  if (u.st === 'rout') return frameOf(c.run || c.walk, t + ph * 2);
  if (u.st === 'move') return u.run && c.run ? frameOf(c.run, t + ph * 2) : frameOf(c.walk, t + ph * 2);
  if (u.st === 'fight' && row < 2) { const a = (jj[3] > .5 ? c.attack_melee2 : c.attack_melee) || c.attack_melee || c.idle; return frameOf(a, t * (.8 + jj[3] * .4) + ph * 3); }
  if (ranged(u) && t - u.last < 2.8 && c.attack_ranged) return frameOnce(c.attack_ranged, Math.max(0, t - u.last + jj[3] * .3));
  return frameOf(c.idle, t + ph * 3);
};
function syncScene() {
  for (const u of U) {
    const m = meshes.get(u); if (!m) continue; let n = 0;
    if (alive(u)) {
      const rot = Math.atan2(u.d.x, u.d.y);
      eachMan(u, (x, y, jj, row) => { put(m, n, x, y, rot + jj[0] * .25 + (u.st === 'rout' ? jj[1] * .6 : 0), clipFor(u, row, jj)); n++; });
    }
    m.count = n; m.instanceMatrix.needsUpdate = true; m.geometry.attributes.aFrame.needsUpdate = true;
    const o = offi.get(u);
    if (o) { if (alive(u)) { const p = officerPos(u), c = units[u.k.key].clips; const fr = u.st === 'move' || u.st === 'rout' ? frameOf(u.run && c.run ? c.run : c.walk, t) : frameOf(c.idle, t); put(o, 0, p.x, p.y, Math.atan2(u.d.x, u.d.y), fr); o.count = 1; } else o.count = 0; o.instanceMatrix.needsUpdate = true; o.geometry.attributes.aFrame.needsUpdate = true; }
  }
  const cnts = {};
  for (const c of corpses) {
    const m = dead.get(c.key + c.side); if (!m) continue; const i = cnts[c.key + c.side] || 0; if (i >= 200) continue; cnts[c.key + c.side] = i + 1;
    const cl = units[c.key].clips.death; put(m, i, c.x, c.y, c.r, frameOnce(cl, Math.min(cl.dur - .01, t - c.t0)));
  }
  for (const [k, m] of dead) { m.count = cnts[k] || 0; m.instanceMatrix.needsUpdate = true; m.geometry.attributes.aFrame.needsUpdate = true; }
  const P = shotGeo.attributes.position.array; let ns = 0;
  for (const s of shots) { const k = (t - s.t0) / .7; if (k < 0 || k > 1 || ns >= MAXSHOT) continue; P[ns * 3] = s.x0 + (s.x1 - s.x0) * k; P[ns * 3 + 1] = 1.5 + Math.sin(k * Math.PI) * 9; P[ns * 3 + 2] = s.y0 + (s.y1 - s.y0) * k; ns++; }
  shotGeo.setDrawRange(0, ns); shotGeo.attributes.position.needsUpdate = true;
  dust.forEach((d, i) => { const f = fx[fx.length - 1 - i]; if (!f) { d.visible = false; return; } const a = (t - f.t0) / 2.4; d.visible = true; d.position.set(f.x, 1 + a * 2, f.y); const s = 4 + a * 7; d.scale.set(s, s * .6, 1); d.material.opacity = .45 * (1 - a); });
  if (sel && alive(sel)) { ring.visible = view === 'colina'; ring.position.x = sel.x; ring.position.z = sel.y; const r = Math.max(width(sel), depth(sel)) / 2 + 2.5; ring.scale.set(r, r, 1); } else ring.visible = false;
  if (sel && sel.gx !== null && view === 'colina') { goal.visible = true; goal.position.x = sel.gx; goal.position.z = sel.gy; } else goal.visible = false;
}

/* ---------- cámaras ---------- */
const camPos = new THREE.Vector3(0, 120, 120), camLook = new THREE.Vector3(0, 0, 0), wantPos = new THREE.Vector3(), wantLook = new THREE.Vector3();
let snap = true;
function cameraTarget() {
  if (view === 'colina') {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const u of U) { if (!alive(u) || u.st === 'rout' && u.rT > 3) continue; const r = Math.max(width(u), depth(u)) / 2 + 4; x0 = Math.min(x0, u.x - r); x1 = Math.max(x1, u.x + r); y0 = Math.min(y0, u.y - r); y1 = Math.max(y1, u.y + r); }
    if (x0 > x1) { x0 = -50; x1 = 50; y0 = -50; y1 = 50; }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, span = Math.max((x1 - x0) / C.aspect * .8, (y1 - y0)) + 10, d = span * .95 + 12;
    wantLook.set(cx, 0, cy - 4); wantPos.set(cx, d * .85, cy + d * .62);
  } else {
    const u = (sel && alive(sel) && !sel.side) ? sel : U.find(v => !v.side && alive(v)) || U[0];
    const p = officerPos(u), dx = u.d.x, dy = u.d.y, rx = -dy, ry = dx;
    wantPos.set(p.x - dx * 3.6 + rx * .8, 2.9, p.y - dy * 3.6 + ry * .8);
    wantLook.set(p.x + dx * 18, 1.0, p.y + dy * 18);
  }
}
function moveCamera(dt) {
  cameraTarget(); const k = snap ? 1 : 1 - Math.exp(-dt * (view === 'colina' ? 2 : 5)); snap = false;
  camPos.lerp(wantPos, k); camLook.lerp(wantLook, k); C.position.copy(camPos); C.lookAt(camLook);
}

/* ---------- capa de rótulos ---------- */
let W = 1, H = 1, DPR = 1;
function fit() { const r = stage.getBoundingClientRect(); DPR = Math.min(devicePixelRatio || 1, 2); W = Math.max(1, r.width); H = Math.max(1, r.height); R.setSize(W, H, false); hud.width = W * DPR; hud.height = H * DPR; C.aspect = W / H; C.updateProjectionMatrix(); }
new ResizeObserver(fit).observe(stage); fit();
const proj = (x, y, h) => { V.set(x, h, y).project(C); return V.z < 1 ? [(V.x + 1) / 2 * W * DPR, (1 - V.y) / 2 * H * DPR] : null; };
function drawHud() {
  hx.clearRect(0, 0, hud.width, hud.height); const d = DPR;
  if (view === 'colina') {
    hx.font = `600 ${12 * d}px "Source Sans 3",sans-serif`; hx.textAlign = 'center';
    for (const u of U) {
      if (!alive(u)) continue; const p = proj(u.x, u.y, 5); if (!p) continue; const lab = u.st === 'rout' ? u.k.n + ' (huyen)' : u.k.n;
      hx.lineWidth = 3 * d; hx.strokeStyle = 'rgba(0,0,0,.5)'; hx.strokeText(lab, p[0], p[1]); hx.fillStyle = u.side ? '#dbe7f3' : '#fff'; hx.fillText(lab, p[0], p[1]);
      if (able(u)) { const bw = 30 * d, m = Math.max(0, Math.min(1, u.moral / 100)); hx.fillStyle = 'rgba(0,0,0,.45)'; hx.fillRect(p[0] - bw / 2, p[1] + 4 * d, bw, 4 * d); hx.fillStyle = m > .45 ? '#7fd08c' : m > .25 ? '#e8c24a' : '#ff6a5a'; hx.fillRect(p[0] - bw / 2, p[1] + 4 * d, bw * m, 4 * d); }
    }
  } else {
    const u = (sel && alive(sel) && !sel.side) ? sel : U.find(v => !v.side && alive(v)); const txt = 'Ojos del oficial: ' + (u ? u.name : '');
    hx.font = `600 ${13 * d}px "Source Sans 3",sans-serif`; hx.textAlign = 'left'; hx.fillStyle = 'rgba(0,0,0,.5)'; hx.fillRect(8 * d, 8 * d, hx.measureText(txt).width + 16 * d, 24 * d); hx.fillStyle = '#fff'; hx.fillText(txt, 16 * d, 25 * d);
    const mw = 92 * d, mh = 92 * d, mx = W * d - mw - 8 * d, my = H * d - mh - 8 * d, s = mw / 200;
    hx.fillStyle = 'rgba(40,52,28,.7)'; hx.fillRect(mx, my, mw, mh);
    for (const v of U) { if (!alive(v)) continue; hx.fillStyle = v.side ? '#9fb7d0' : v === u ? '#ffe39a' : '#ff7a6a'; const w2 = Math.max(3 * d, width(v) * s), h2 = Math.max(3 * d, depth(v) * s); hx.fillRect(mx + mw / 2 + v.x * s - w2 / 2, my + mh / 2 + v.y * s - h2 / 2, w2, h2); }
  }
  if (banner && banner.t > 0) { hx.font = `700 ${Math.round(Math.min(26, W / 15)) * d}px Cinzel,Georgia,serif`; hx.textAlign = 'center'; const y = view === 'colina' ? H * d * .45 : H * d * .22; hx.lineWidth = 5 * d; hx.strokeStyle = 'rgba(0,0,0,.55)'; hx.strokeText(banner.txt, W * d / 2, y); hx.fillStyle = '#fff'; hx.fillText(banner.txt, W * d / 2, y); }
  hx.font = `600 ${13 * d}px "Source Sans 3",sans-serif`; hx.textAlign = 'right'; hx.fillStyle = 'rgba(255,255,255,.95)'; hx.fillText(fmt(t), W * d - 10 * d, 22 * d);
}

/* ---------- sonido marcado: la pisada del oficial cae cuando su pie toca el suelo ---------- */
let lastPh = 0;
function sounds() {
  if (!AC || !sOn) return;
  const u = (sel && alive(sel) && !sel.side) ? sel : U.find(v => !v.side && alive(v));
  if (u && (u.st === 'move' || u.st === 'rout')) { const c = units[u.k.key].clips, cl = u.run && c.run ? c.run : c.walk, ph = (t / cl.dur) % 1, half = ph >= .5 ? 1 : 0; if (half !== lastPh) { lastPh = half; play('paso', view === 'colina' ? .35 : .9); } }
  let fight = 0, near = 0;
  for (const v of U) if (v.st === 'fight') { fight++; const dd = Math.hypot(v.x - camPos.x, v.y - camPos.z); near = Math.max(near, 1 / (1 + dd / 25)); }
  if (loopG) loopG.gain.setTargetAtTime(fight ? .25 + near * .5 : 0, AC.currentTime, .5);
  if (fight && t - lastClang > .18 / Math.min(4, fight)) { lastClang = t; const g = .25 + near * .8; play(Math.random() < .6 ? 'hierro' : 'escudo', g); if (Math.random() < .12) play('grito', g * .7); }
}

/* ---------- bucle ---------- */
let vis = true; new IntersectionObserver(es => { for (const e of es) vis = e.isIntersecting; }).observe(stage);
let last = performance.now(), uiT = 0, ready = false;
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (ready) {
    if (running && !over) { acc += dt * spd; while (acc >= .1) { acc -= .1; step(.1); } }
    if (vis) { try { syncScene(); moveCamera(dt); R.render(S, C); drawHud(); if (running) sounds(); } catch (e) { console.error(e); } }
    uiT += dt; if (uiT > .25) { uiT = 0; ui(); }
  }
  requestAnimationFrame(loop);
}

/* ---------- mandos ---------- */
function setup(s) {
  seed = s; U = []; L = []; corpses = []; shots = []; fx = []; t = 0; over = null; used = {}; stats = {}; acc = 0; met = {}; snap = true;
  U.push(mk(0, 'pike', 'Piqueros', 4, 44, 120)); U.push(mk(0, 'hop', 'Hoplitas', -30, 44, 96)); U.push(mk(0, 'vel', 'Vélites', 0, 28, 60));
  U.push(mk(1, 'ehop', 'Hoplitas de Tarento', -14, -44, 96)); U.push(mk(1, 'ehop', 'Hoplitas aliados', 20, -44, 96)); U.push(mk(1, 'cav', 'Jinetes de Tarento', 64, -46, 40)); U.push(mk(1, 'sli', 'Honderos', 2, -28, 60));
  sel = U[0]; banner = { txt: 'Pulsa «Empezar»', t: 9999 }; $('log').innerHTML = ''; log('Los dos ejércitos se miran. Tarento tiene jinetes en su ala izquierda.', '');
  buildMeshes(); buildCards(); ui();
}
function buildCards() {
  $('units').innerHTML = U.filter(u => !u.side).map(u => `<button class="uc" id="uc${u.id}" aria-pressed="${u === sel}"><b>${u.name}</b><small id="um${u.id}"></small><div class="mb"><i id="ub${u.id}"></i></div></button>`).join('');
  U.filter(u => !u.side).forEach(u => { $('uc' + u.id).onclick = () => { sel = u; ui(); }; });
}
function ui() {
  for (const u of U) {
    if (u.side) continue; const m = $('um' + u.id), b = $('ub' + u.id), c = $('uc' + u.id); if (!m) continue;
    const st = u.st === 'gone' ? 'fuera' : u.st === 'rout' ? 'huyen' : u.hold ? 'aguantan' : u.st === 'fight' ? 'luchan' : u.st === 'move' ? 'marchan' : 'quietos';
    m.textContent = `${Math.max(0, Math.round(u.men))} · ${st}${u.fat > 70 ? ' · agotados' : ''}`; const mo = Math.max(0, Math.min(100, u.moral)); b.style.width = (able(u) ? mo : 0) + '%'; b.style.background = mo > 45 ? 'var(--ok)' : mo > 25 ? 'var(--bronze)' : 'var(--red)'; c.setAttribute('aria-pressed', u === sel);
  }
  $('enemy').textContent = 'Tarento: ' + U.filter(u => u.side).map(u => `${u.k.n} ${Math.max(0, Math.round(u.men))}${u.st === 'rout' ? ' (huyen)' : u.st === 'gone' ? ' (fuera)' : ''}`).join(' · ');
  $('bHold').setAttribute('aria-pressed', !!(sel && sel.hold)); $('bAug').disabled = !!used.aug; $('bDev').disabled = !!used.dev;
  $('bView').setAttribute('aria-pressed', view === 'oficial'); $('bView').textContent = view === 'oficial' ? 'Subir a la colina' : 'Ojos del oficial';
}
$('bGo').onclick = async () => {
  audio(); if (AC && AC.state === 'suspended') AC.resume(); if (over) setup(seed + 11);
  running = !running; $('bGo').textContent = running ? 'Pausa' : 'Seguir';
  if (running && t < .2) { banner = { txt: '¡Que suenen los cuernos!', t: 2 }; setTimeout(() => { play('cuerno', 1); play('canto', .6); }, 250); log('Suenan los cuernos. Empieza la batalla.', ''); }
  else if (!running) banner = { txt: 'Pausa', t: 9999 }; else banner = null;
};
$('bView').onclick = () => { view = view === 'colina' ? 'oficial' : 'colina'; snap = true; ui(); };
$('bSpd').onclick = () => { spd = spd === 1 ? 2 : 1; $('bSpd').setAttribute('aria-pressed', spd === 2); };
$('bSnd').onclick = () => { sOn = !sOn; $('bSnd').setAttribute('aria-pressed', sOn); if (sOn) audio(); if (loopG && !sOn) loopG.gain.value = 0; };
$('bAll').onclick = () => { for (const u of U) if (!u.side && able(u)) { u.hold = false; u.tgt = null; u.gx = u.x; u.gy = u.y - (ranged(u) ? 28 : 55); } log('Orden a todos: ¡adelante!', ''); play('orden', 1); play('grito', .6); };
$('bHold').onclick = () => { if (!sel || !able(sel)) return; sel.hold = !sel.hold; if (sel.hold) { sel.gx = null; sel.gy = null; sel.tgt = null; sel.run = false; log(`${sel.name}: ¡aguantad! Se plantan tras el escudo.`, ''); play('orden', 1); } ui(); };
$('bCharge').onclick = () => { if (!sel || !able(sel)) return; sel.hold = false; if (!(sel.tgt && able(sel.tgt)) && sel.gx === null) sel.tgt = nearest(sel); sel.run = true; log(`${sel.name}: ¡a la carrera!`, ''); play('grito', 1); };
$('bAug').onclick = () => { if (used.aug) return; used.aug = 1; for (const u of U) if (!u.side && able(u)) u.moral += 15; log('El augurio es favorable: las aves vuelan a la derecha. +15 de moral a todos.', 'g'); say('Augurio favorable'); play('cuerno', 1); play('coro', .7); ui(); };
$('bDev').onclick = () => { if (used.dev) return; used.dev = 1; for (const u of U) { if (!able(u)) continue; if (u.side) u.moral -= 18; else u.moral += 12; } log('Devotio: tu general se consagra a los dioses y se lanza solo contra el enemigo. Tarento −18, los tuyos +12.', 'g'); say('¡Devotio!'); play('clamor', 1); play('cuerno', .8); ui(); };
$('bNew').onclick = () => { running = false; $('bGo').textContent = 'Empezar'; setup(seed + 17); };
const ray = new THREE.Raycaster(), NDC = new THREE.Vector2(), PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), HIT = new THREE.Vector3();
glc.addEventListener('pointerdown', e => {
  if (view !== 'colina' || !ready) return; const r = glc.getBoundingClientRect(); NDC.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(NDC, C); if (!ray.ray.intersectPlane(PLANE, HIT)) return; const wx = HIT.x, wy = HIT.z;
  const own = U.find(u => !u.side && able(u) && inBox(u, wx, wy, 4)); if (own) { sel = own; ui(); return; }
  if (!sel || !able(sel)) return; const en = U.find(u => u.side && able(u) && inBox(u, wx, wy, 4)); sel.hold = false;
  if (en) { sel.tgt = en; sel.gx = null; sel.gy = null; log(`${sel.name}: ¡a por ${en.name}!`, ''); play('orden', .8); } else { sel.tgt = null; sel.gx = wx; sel.gy = wy; }
  ui();
});

(async () => {
  const keys = [...new Set(Object.values(K).map(k => k.key))]; let n = 0;
  const got = await Promise.all(keys.map(k => loadUnit(k).then(u => { n++; $('load').textContent = `Cargando los soldados… ${n} de ${keys.length}`; return u; })));
  if (got.some(u => !u)) { $('load').textContent = 'No se pudieron cargar los soldados.'; return; }
  keys.forEach((k, i) => { units[k] = got[i]; });
  setup(7); ready = true; $('load').remove();
})();
requestAnimationFrame(loop);
