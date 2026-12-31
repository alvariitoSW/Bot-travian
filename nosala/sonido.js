// Todo lo que se oye en Nosala. Sin dependencias. Las muestras vienen de datos/son.bin (se fabrican en horno/sonido).
// Coordenadas del juego: y hacia arriba, mirar con yaw = (sin yaw, cos yaw) en (x,z); el mar está hacia -z, como en terreno.js.
//   const so = await sonido({lee});  boton.onclick = so.arranca;  y en cada cuadro: so.oyente(...); so.ambiente({...})
//   so.musica('noche') dice en qué parte del juego estamos; con eso y con ambiente() elige la pieza musica.js. so.musica(null) la calla.
//   ambiente: fuego, mar (0 lejos … 1 en la orilla), viento, nube, tension, alba y dia, todo de 0 a 1; fx,fy,fz = dónde está la hoguera. Lo que no se diga se queda como estaba.
// Cada voz se arma al sonar y se suelta al acabar: con el uso no se acumula nada.
import { musica } from './musica.js';
const DB = x => 10 ** (x / 20), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lp = (a, b, t) => a + (b - a) * t, sua = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t) }, az = (a = 1, b = 0) => b + Math.random() * (a - b);
const VOCES = 10, FINAS = 6, OLAS = 3, CHISPAS = 2; // en total nunca más de 14 a la vez: 10 + olas y chispas (4 como mucho entre las dos)
// nombre: [volumen dB, a cuántos metros empieza a perder, cuánto pierde, dirección fina con cascos, variación de tono, importancia]
const N = {
  paso: [-10, 2, 1, 0, .05, 1], corre: [-7, 2, 1, 0, .05, 1], mojado: [-5, 2, 1, 0, .05, 1], agua: [-8, 2, 1, 0, .06, 1], vadea: [-6, 2, 1, 0, .06, 1], arma: [-23, 2, 1, 0, .06, 0],
  paso_e: [1.5, 2, 1.35, 1, .06, 5], corre_e: [2.5, 2, 1.3, 1, .06, 6], patas: [2, 2, 1.35, 1, .07, 5], arrastra: [-1, 2, 1.3, 1, .06, 4],
  piedra: [4.5, 9, .8, 1, .015, 8], jadeo: [0, 1.5, 1.5, 1, .05, 6], siseo: [-2, 2.5, 1.2, 1, .05, 6], grito_e: [4, 3, .8, 1, .05, 9], quejido_e: [0, 3, 1, 1, .05, 7],
  escudo: [3, 3, .8, 0, .04, 8], tajo: [-6, 3, 1, 0, .06, 4], carne: [2, 3, .9, 0, .05, 7], herida: [0, 3, .8, 0, .03, 9], muere: [0, 3, .7, 0, .02, 10], cae: [-3, 3, 1, 0, .05, 5],
  coge: [-10, 2, 1, 0, .06, 3], suelta: [-4, 2, 1, 0, .06, 3], lena: [-3, 3, 1, 0, .05, 5], arena_fuego: [-3, 3, .9, 0, .05, 7], tizon: [-9, 2.5, 1, 0, .08, 3], apaga: [-2, 3, .8, 0, .02, 8], latido: [-11, 2, 1, 0, .03, 6], ola: [6, 8, .5, 0, .03, 9]
};
export async function sonido({ lee = async f => (await fetch('datos/' + f)).arrayBuffer(), ctx } = {}) {
  ctx ||= new AudioContext({ latencyHint: 'balanced' }); const fuera = !!ctx.startRendering; // «fuera»: se está grabando, no jugando
  // ---------- muestras ----------
  const mitad = new OfflineAudioContext(1, 1, 24000); // casi todo se abre a 24000: ocupa la mitad y no pierde nada que se oiga. Los golpes con brillo (s.f), enteros
  const B = {}, banco = async f => { const [j, bin] = await Promise.all([lee(f + '.json'), lee(f + '.bin')]), ind = JSON.parse(new TextDecoder().decode(j)).s;
  await Promise.all(Object.entries(ind).map(async ([n, s]) => { B[n] = await Promise.all(s.m.map(async ([p, l, hz, t]) => Object.assign(await (s.f ? ctx : mitad).decodeAudioData(bin.slice(p, p + l)), { hz, t }))); if (s.lazo) B[n].lazo = s.lazo; if (s.real) { B[n].real = 1; B[n].db = s.db || 0; if (N[n]) N[n] = [N[n][0] + B[n].db, ...N[n].slice(1)] } if (n.startsWith('p_')) N[n] = [-3, 5, 1, 0, .045, 1] })) };
  await Promise.all([banco('son'), banco('pasos').catch(e => console.warn(e))]); // los pasos (pasos.js): se oyen desde el pie, y casi sin perder al alejarse la cámara
  // ---------- mesa de mezclas: fondo + golpes → limitador → tope suave → volumen general ----------
  const G = (v, a) => { const g = ctx.createGain(); g.gain.value = v; if (a) g.connect(a); return g }, F = (tipo, f, a, q = .5) => { const b = ctx.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; b.connect(a); return b };
  const vol = G(1, ctx.destination), telon = G(fuera ? 1 : 0, vol), top = ctx.createWaveShaper(), C = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1, a = Math.abs(x); C[i] = Math.sign(x) * (a < .6 ? a : .6 + .28 * Math.tanh((a - .6) / .28)) } top.curve = C; top.connect(telon);
  const lim = ctx.createDynamicsCompressor(); for (const [k, v] of Object.entries({ threshold: -11, knee: 6, ratio: 12, attack: .003, release: .16 })) lim[k].value = v;
  const sal = G(DB(-2.5), top); lim.connect(sal); // el limitador del navegador sube el volumen por su cuenta: aquí se le quita
  const golpes = G(1, lim), fonE = F('peaking', 620, lim, .55), fondo = G(1, fonE);
  // ---------- fundirse con la música ----------
  // El espacio: lo que suena y la música vuelven por el mismo eco, corto y oscuro, como en una cala. Cuanto más lejos, más eco y menos golpe seco.
  const eco = ctx.createConvolver(), ecoS = G(1, lim); eco.normalize = false; eco.connect(ecoS); { const R = ctx.sampleRate, T = 1.2, n = Math.round(R * T), b = ctx.createBuffer(2, n, R); let q = 9; const az_ = () => (q = q * 16807 % 2147483647) / 1073741823.5 - 1;
    for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); let y = 0, z = 0, e = 0; for (let i = 0; i < n; i++) { const t = i / R, k = .5 * Math.exp(-t * 3.2) + .05, a = Math.min(1, t / .035); y += (az_() - y) * k; z += (y - z) * .012; x[i] = (y - z) * a * Math.exp(-t * 5.2) } // la ladera devuelve el golpe un poco después
      for (const [t, g] of [[.019 + c * .006, .5], [.043 - c * .009, .36], [.081 + c * .013, .25], [.19 + c * .02, .13]]) for (let i = 0; i < 90; i++) x[Math.round(t * R) + i] += g * .09 * Math.exp(-i / 22) * (i % 2 ? .4 : 1); for (let i = 0; i < n; i++) e += x[i] * x[i]; e = 1 / Math.sqrt(e); for (let i = 0; i < n; i++) x[i] *= e } eco.buffer = b }
  // La escala: la música está en re. Lo que tiene nota (un pájaro, una madera, un crujido) se lleva al grado más cercano: re, fa, sol, la, do. Nunca más de tono y medio.
  const RE = 146.832, GRADOS = [0, 3, 5, 7, 10, 12], afina = f => { const s = 12 * Math.log2(f / RE), o = Math.floor(s / 12), r = s - 12 * o; let m = 0; for (const g of GRADOS) if (Math.abs(g - r) < Math.abs(m - r)) m = g; return RE * 2 ** (o + m / 12) };
  const musG = G(1, telon), ecoM = G(.10, eco); let mus = 0, hueco = 0; // la música deja sitio al golpe que importa
  // un sitio en el espacio; los finos (HRTF) dan arriba/abajo y delante/detrás con cascos, los otros solo izquierda/derecha
  const sitio = (x, y, z, ref, cae, fina, a) => { const p = ctx.createPanner(); p.panningModel = fina ? 'HRTF' : 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = cae; p.maxDistance = 200; coloca(p, x, y, z); p.connect(a); return p };
  const coloca = (p, x, y, z) => { if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z } else p.setPosition(x, y, z) };
  // cambia un mando sin escalones, y solo si de verdad cambia
  const va = (P, v, t = .15) => { if (Math.abs((P._v ?? 1e9) - v) > Math.abs(v) * .01 + 1e-5) { P._v = v; P.setTargetAtTime(v, ctx.currentTime, t) } };
  // ---------- lo que suena siempre ----------
  const lazo = (n, a, desde = 0) => { const s = ctx.createBufferSource(), [i, f] = B[n].lazo; s.buffer = B[n][0]; s.loop = true; s.loopStart = i; s.loopEnd = f; if (B[n].db) s.connect(G(DB(B[n].db), a)); else s.connect(a); s.start(0, i + desde * (f - i)); return s };
  const L = { x: 0, y: 1.6, z: 0, sx: 0, cz: 1 }, marF = F('lowpass', 900, fondo), marG = G(0, marF), mI = sitio(-18, 0, -14, 1, 0, 0, marG), mD = sitio(18, 0, -14, 1, 0, 0, marG), rumI = G(0, mI), rumD = G(0, mD); lazo('rumor', rumI, 0); lazo('rumor', rumD, .47);
  const vieG = G(0, fondo), vieF = F('lowpass', 500, vieG); lazo('viento', vieF, .2);
  // El viento canta: cuatro cuerdas de aire en la escala de la música, dentro del propio viento. Muy flojas; con la música callada, la recuerdan. Si algo te acecha dejan de sonar: ese silencio avisa.
  const canG = G(0, fondo); canG.connect(G(.8, eco)); const CAN = [RE, RE * 1.5, RE * 2, RE * 2].map(f => { const g = G(0, canG), b = F('bandpass', f, g, 34); return { g, b } }); { const e = G(1); for (const k of CAN) e.connect(k.b); lazo('viento', e, .6) } const FRASE = [12, 17, 19, null, 17, 15, 10, 12, null, 12, 15, 10, 14, 12, null, null]; let nota = 0, tNota = 0;
  const hojG = G(0, fondo); if (B.hojas) { lazo('hojas', hojG, .1); hojG.connect(G(.1, eco)) }
  const fueP = sitio(0, .3, 0, 2, 1.1, 0, fondo), fueF = F('lowpass', 9000, fueP), llaG = G(0, fueF), bajG = G(0, fueF), braG = G(0, fueF); lazo('llama', llaG); lazo('baja', bajG, .3); lazo('brasas', braG, .6);
  { const p = sitio(0, -50, 0, 1, 9, 1, fondo); setTimeout(() => p.disconnect(), 3000) } // la tabla de oídos del navegador tarda en cargar: se pide ya
  // ---------- voces sueltas ----------
  const vivas = new Set(), ult = {}; const elige = n => { const k = B[n].length, u = ult[n] ??= []; let i = 0; if (k > 1) do i = Math.floor(Math.random() * k); while (u.includes(i)); u.push(i); while (u.length > Math.min(3, k - 1)) u.shift(); return B[n][i] }; // ninguna de las tres últimas
  const suena = () => fuera || ctx.state === 'running';
  // arma una voz: muestra → filtro → volumen → sitio → mesa. Al acabar se desenchufa y sus piezas vuelven al cajón para la siguiente.
  // Los sitios finos se estrenan siempre: reusados, el navegador tarda 40 ms en girar y el oído creería que viene de donde el anterior.
  const cajon = [], cajonP = [];
  function echa(n, clase, a, { v, tono, corte, pos, peso = 0, toma, moja = .12, blando = 0 }) {
    const s = ctx.createBufferSource(), k = cajon.pop() || (() => { const g = ctx.createGain(); const w = G(0, eco); g.connect(w); return { g, w, f: F('lowpass', 2e4, g) } })(), { f, g, w } = k, fina = !!pos?.[5]; s.buffer = toma || elige(n); s.playbackRate.value = s.buffer.hz ? afina(s.buffer.hz * tono) / s.buffer.hz : tono; if (clase !== 'voz' && B[n].db) v *= DB(B[n].db);
    g.gain.cancelScheduledValues(0); g.gain.value = blando ? v * (1 - .75 * blando) : v; if (blando) { g.gain.setValueAtTime(v * (1 - .75 * blando), ctx.currentTime); g.gain.linearRampToValueAtTime(v, ctx.currentTime + .018) } /* sin canto en el arranque: no pica */ f.frequency.value = Math.min(corte, 2e4); s.connect(f); let p = null;
    { const d = pos ? Math.hypot(pos[0] - L.x, pos[1] - L.y, pos[2] - L.z) : 0, a = pos ? pos[3] / (pos[3] + pos[4] * Math.max(0, d - pos[3])) : 1; w.gain.value = Math.min(1, moja * (1 + d / 9)) * a }
    if (pos) { if (!fina && (p = cajonP.pop())) { p.refDistance = pos[3]; p.rolloffFactor = pos[4]; coloca(p, pos[0], pos[1], pos[2]); p.connect(a) } else p = sitio(...pos, a); g.connect(p) } else g.connect(a);
    const z = { clase, peso, p, fina, t: ctx.currentTime, corta(t = .02) { if (z.fin) return; z.fin = true; vivas.delete(z); g.gain.setTargetAtTime(0, ctx.currentTime, t / 3); s.stop(ctx.currentTime + t * 2) } };
    s.onended = () => { z.fin = true; z.p = null; vivas.delete(z); s.disconnect(); g.disconnect(); g.connect(w); cajon.push(k); if (p) { p.disconnect(); if (!fina) cajonP.push(p) } s.onended = null }; vivas.add(z); s.start(); return z
  }
  const cuenta = c => { let k = 0; for (const z of vivas) if (z.clase === c) k++; return k };
  // cuánto está a la espalda (0..1) y a qué distancia
  const donde = (x, y, z) => { const dx = x - L.x, dy = y - L.y, dz = z - L.z, d = Math.hypot(dx, dy, dz) || .01; return [d, cl(-(dx * L.sx + dz * L.cz) / d)] };
  let mu = null, parte = {}, sabe = {}; // la música: musica.js
  let susto = 0; const faltan = new Set(), nada = { mueve() {}, para() {} };
  /** Suena algo en un sitio (sin x,y,z, en la cabeza del jugador). Devuelve {mueve(x,y,z), para(seg)} por si el que suena se mueve. */
  function pon(n, { x, y, z, vol: v = 1, tono = 1, tapado = 0, blando = 0 } = {}) {
    const c = N[n]; if (!c && !faltan.has(n)) { faltan.add(n); console.warn('ruido que no existe: ' + n) } if (!c || !B[n] || !suena() || v <= 0) return nada; const [db, ref, cae, fina, dt, imp] = c, lejos = x !== undefined; let d = 0, tras = 0; if (lejos) [d, tras] = donde(x, y ?? L.y, z);
    const cerca = lejos ? ref / (ref + cae * Math.max(0, d - ref)) : 1, fuerza = DB(db) * v * cerca; if (!(fuerza >= .0008)) return nada; const peso = imp + 20 * Math.log10(fuerza) / 6;
    if (cuenta('voz') >= VOCES) { let m = null; for (const q of vivas) if (q.clase === 'voz' && (!m || q.peso - (ctx.currentTime - q.t) * 6 < m.peso - (ctx.currentTime - m.t) * 6)) m = q; if (m.peso - (ctx.currentTime - m.t) * 6 > peso) return nada; m.corta() }
    let hf = 0; if (fina) for (const q of vivas) if (q.fina) hf++;
    // el aire se come los agudos con la distancia; la cabeza, los de atrás; y si hay algo en medio, casi todos
    const corte = lejos ? 19000 / (1 + d * .055) * (1 - .45 * tras * (fina ? 1 : .6)) * (.035 ** cl(tapado)) : 20000 * (.035 ** cl(tapado));
    if (fina && lejos && d < 7) susto = Math.max(susto, (1 - d / 7) * (.45 + .55 * tras)); // el mundo calla un poco cuando algo pisa cerca
    if (imp >= 7 && fuerza > .08) hueco = Math.max(hueco, Math.min(1, fuerza * 2)); if (n === 'pisada' && lejos && d < 30) susto = Math.max(susto, .95 * (1 - d / 34)); // la lluvia de verdad tapa: se aparta con cada paso del cíclope
    const o = echa(n, 'voz', golpes, { v: DB(db + az(1, -1)) * v * (1 - .45 * cl(tapado)) * (fina ? 1 + .35 * tras * sua(9, 3, d) : 1), tono: tono * (1 + az(dt, -dt)), corte, pos: lejos ? [x, y ?? L.y, z, ref, cae, fina && hf < FINAS] : null, peso, blando });
    return { mueve(a, b, c) { if (o.p && !o.fin) coloca(o.p, a, b, c) }, para: t => o.corta(t || .15) }
  }
  // ---------- oído y ambiente ----------
  function oyente(x, y, z, yaw) { const sx = Math.sin(yaw), cz = Math.cos(yaw), l = ctx.listener; L.x = x; L.y = y; L.z = z; L.sx = sx; L.cz = cz;
    if (l.positionX) { l.positionX.value = x; l.positionY.value = y; l.positionZ.value = z; l.forwardX.value = sx; l.forwardY.value = 0; l.forwardZ.value = cz } else { l.setPosition(x, y, z); l.setOrientation(sx, 0, cz, 0, 1, 0) } }
  const A = { fuego: 0, mar: .5, viento: .2, nube: 0, tension: 0, alba: 0, dia: 0 }, TA = { fuego: .35, mar: .9, viento: 1.2, nube: 1.6, tension: 2, alba: 3, dia: 1.5 }; let ta = -1, tOla = 0, tOri = 1.5, tChi = 0, tGav = 3, raf = 0, rafO = .5, tRaf = 0, pf = [0, .3, 0], tPaj = 4, tBuh = 25, pro = null, tRompe = -99;
  function ambiente(o = {}) {
    const t = ctx.currentTime, dt = ta < 0 ? 9 : t - ta; if (!suena() || dt < .045) return; ta = t; // con 20 veces por segundo sobra
    for (const k in A) if (o[k] !== undefined) A[k] += (cl(o[k]) - A[k]) * (1 - Math.exp(-dt / TA[k])); const { fuego, mar, viento, nube, alba, dia } = A, ten = A.tension * (1 - dia); susto *= Math.exp(-dt / .7);
    for (const k of ['tension', 'fuego', 'mar', 'dia', 'alba', 'viento']) if (o[k] !== undefined) sabe[k] = o[k]; if (o.fuego !== undefined) sabe.fuego = o.fuego * (1 - sua(9, 17, Math.hypot(L.x - (o.fx ?? pf[0]), L.z - (o.fz ?? pf[2])))); // la música de hoguera, solo si estás al lado
    mu?.paso(dt, Object.assign(sabe, parte));
    { const m = mu?.dice?.(); mus += ((m?.suena ? 1 : 0) - mus) * (1 - Math.exp(-dt / 2.5)); hueco *= Math.exp(-dt / .8); va(musG.gain, 1 - .38 * hueco, .05); va(fonE.gain, -3.5 * mus, .5) } // donde vive la música, el fondo se aparta; donde pega un golpe, se aparta la música
    va(fondo.gain, lp(.85, 1.35, Math.max(dia, alba)) * (1 - .42 * susto) * (1 - .3 * ten) * (1 - .12 * mus), .06); const tierra = parte?.cap !== 'tormenta' && !(nube > .45), quieto = tierra && ten < .06 && susto < .15;
    // mar: de lejos, un rumor sordo; de cerca, olas con espuma. Cada ola se echa suelta, en un punto distinto de la orilla
    const luz = Math.max(alba * .9, dia), fm = 420 * 2 ** (4.4 * Math.min(1, mar * .85 + .22 * luz)); va(marF.frequency, fm, .3); va(marG.gain, lp(.22, 1, mar ** 1.3) * (1 - .4 * ten) * (1 + .2 * dia + .3 * alba), .3); va(rumI.gain, .12); va(rumD.gain, .10);
    const mz = o.mz ?? -1, zm = mz > 0 ? Math.max(L.z, 4) + 12 : Math.min(L.z, -4) - 12; // mz: a qué lado queda el mar
    if (Math.abs(zm - (mI._z ?? 99)) + Math.abs(L.x - (mI._x ?? 99)) > 1.5) { mI._z = zm; mI._x = L.x; coloca(mI, L.x - 18, 0, zm); coloca(mD, L.x + 18, 0, zm) }
    const libre = () => cuenta('ola') < OLAS && cuenta('ola') + cuenta('chispa') < 4; // si no hay hueco, espera su turno
    // la ola rompe a compás con la música: se escoge antes y se suelta para que llegue justo. Sin música, cuando quiera
    if (t > tOla && libre()) { pro ??= { b: elige('ola'), r: az(1.06, .84), t }; const c = mu?.compas?.(), l = c ? ((c.falta - (pro.b.t || 1.6) / pro.r) % c.dura + c.dura) % c.dura : 0; if (l < .09 || t - pro.t > 7) { tOla = t + lp(az(9.5, 6), az(6.5, 4), dia); tRompe = ctx.currentTime + (pro.b.t || 1.6) / pro.r; echa('ola', 'ola', marG, { toma: pro.b, moja: .035, v: az(1.6, .8) * (1 + 1.1 * (1 - dia) * sua(.14, .34, mar)) /* de noche, junto al acantilado, se tiene que oír: tapa tus pasos */, tono: pro.r, corte: 2e4, pos: [L.x + az(26, -26), 0, zm, 1, 0, 0] }); pro = null } }
    if (t > tOri && libre()) { tOri = t + az(5.5, 2.4); const v = sua(.5, 1, mar) * .9; if (v > .03) echa('orilla', 'ola', marG, { v: v * az(1.1, .5), tono: az(1.12, .85), corte: 2e4, pos: [L.x + az(8, -8), 0, zm - 8 * mz, 1, 0, 0] }) }
    // viento: rachas al azar por encima de la muestra
    if (t > tRaf) { tRaf = t + az(5, 1.6); rafO = az(1) } raf += (rafO - raf) * (1 - Math.exp(-dt / 1.3)); const w = cl(viento * .75 + nube * .6) * (1 - .35 * dia); va(vieG.gain, (.03 + .62 * w ** 1.25) * (.55 + .75 * raf), .25); va(vieF.frequency, 260 + 1500 * w * (.4 + .6 * raf) + 1300 * nube * raf, .3);
    // la nota que canta el viento: la frase de la música, muy despacio
    if (t > tNota) { const q = FRASE[nota++ % FRASE.length]; tNota = t + az(4.6, 3.2); if (q !== null) va(CAN[3].b.frequency, RE * 2 ** (q / 12), .5); CAN[3].v = q === null ? 0 : 1 }
    { const k = quieto ? 1 : 0; va(canG.gain, k * (.25 + .75 * raf) * (.3 + .7 * w) * lp(1, .45, mus), k ? 1.2 : .25); va(CAN[0].g.gain, 3.2, .5); va(CAN[1].g.gain, 2.6 * (.5 + .5 * Math.sin(t * .11)), 1); va(CAN[2].g.gain, 2 * (.5 + .5 * Math.sin(t * .073 + 2)), 1); va(CAN[3].g.gain, 4 * (CAN[3].v || 0) * lp(1, .25, mus), .9) }
    // lo vivo: hojas con cada racha, pájaros de día y un búho de noche. Callan cuando algo te busca
    va(hojG.gain, tierra ? .55 * cl(viento * 1.1) * (1 - .75 * sua(.35, .7, mar)) * (.1 + 1.05 * raf * raf) * (1 - .85 * cl(ten * 4)) : 0, .35);
    if (B.pajaro && t > tPaj) { const q = quieto ? Math.max(dia, alba) : 0; tPaj = t + (Math.random() < .35 ? az(1.8, .7) : az(15, 6)); if (q > .3 && cuenta('vida') < 2) { const a = az(6.28), d = az(34, 14); echa('pajaro', 'vida', fondo, { v: .5 * q * az(1.1, .5), tono: az(1.08, .9), corte: 6500, moja: .3, pos: [L.x + Math.sin(a) * d, 5, L.z + Math.cos(a) * d, 6, 1, 0] }) } }
    if (B.buho && t > tBuh) { tBuh = t + az(70, 32); if (quieto && dia < .1 && alba < .2) { const a = az(6.28); echa('buho', 'vida', fondo, { v: .4, tono: az(1.03, .97), corte: 3000, moja: .45, pos: [L.x + Math.sin(a) * 40, 7, L.z + Math.cos(a) * 40, 6, 1, 0] }) } }
    // hoguera: viva, baja y brasas se pasan el relevo; los chasquidos caen al azar, a rachas
    if (o.fx !== undefined && (o.fx !== pf[0] || o.fz !== pf[2] || (o.fy ?? .3) !== pf[1])) coloca(fueP, ...pf = [o.fx, o.fy ?? .3, o.fz]); const vi = sua(.42, .95, fuego), bj = sua(.1, .4, fuego) * (1 - vi) ** .5, br = sua(0, .06, fuego) * (1 - .8 * sua(.15, .5, fuego));
    va(llaG.gain, lp(.42, .58, dia) * vi ** .6 * lp(.75, 1, fuego)); va(bajG.gain, .32 * bj); va(braG.gain, .20 * br); { const [d, tr] = donde(...pf); va(fueF.frequency, 13000 / (1 + d * .06) * (1 - .3 * tr), .1) }
    if (t > tChi) { const ritmo = .25 + 3.4 * fuego ** 1.4; tChi = t + (Math.random() < .2 ? az(.16, .05) : -Math.log(1 - Math.random()) / ritmo); if (fuego > .02 && libre() && cuenta('chispa') < CHISPAS) echa('chasca', 'chispa', fueF, { v: DB(az(-7, -21)) * lp(.35, 1, fuego), tono: az(1.2, .7), corte: 9000 }) }
    // gaviotas: lejos, sobre el agua; al alba más que de día
    if (t > tGav && libre()) { const q = Math.max(alba > .25 ? alba : 0, dia * .8); tGav = t + (q ? lp(az(16, 7), az(26, 11), dia) : 2); if (q > .1) echa('gaviota', 'ola', fondo, { v: .2 * q * az(1.2, .4), tono: az(1.1, .88), corte: 5200, pos: [L.x + az(60, -60), 22, L.z + mz * az(50, 15), 1, 0, 0] }) }
  }
  /** Añade ruidos calculados (ruidos.js): R = {nombre: {m: [Float32Array…], n: [como en N], lazo}}. Los de lazo suenan siempre: devuelve {nombre: volumen(v, seg)} */
  function suma(R, sr) { const o = {}; for (const n in R) { N[n] = R[n].n; if (B[n]?.real) { /* hay grabación de verdad: la calculada no se usa */ if (!B[n].lazo) N[n] = [N[n][0] + B[n].db, ...N[n].slice(1)] } else B[n] = R[n].m.map(m => { const b = ctx.createBuffer(1, m.length, sr); b.copyToChannel(m, 0); b.hz = m.hz; return b }); if (R[n].lazo) { if (!B[n].real) B[n].lazo = [0, R[n].m[0].length / sr]; const g = G(0, fondo), k = DB(N[n][0]); const q = lazo(n, g); o[n] = (v, s = .4, tono = 0) => { va(g.gain, k * v, s); if (tono) va(q.playbackRate, tono, s) } } } return o }
  // ---------- mandos ----------
  let ap = 0; const sube = (v, s) => { const g = telon.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, s / 3) };
  const sigue = async () => { clearTimeout(ap); if (!fuera && ctx.state !== 'running') await ctx.resume(); sube(1, .25) };
  const api = { ctx, salida: vol, musica(cap, { dios = 0, viene } = {}) { parte = { cap, dios, viene }; if (cap && !fuera) mu ??= musica({ so: { ctx, salida: musG, eco: ecoM } }); if (!cap) mu?.paso(.05, parte); return mu }, pon, hay: n => !!B[n], suma, oyente, ambiente, arranca: sigue, sigue,
    pausa() { if (fuera) return; sube(0, .06); clearTimeout(ap); ap = setTimeout(() => ctx.suspend(), 120) },
    calla(s = 1.5) { sube(0, s) }, // se vuelve a oír con sigue() o arranca()
    nivel(v) { vol.gain.setTargetAtTime(cl(v, 0, 1.5), ctx.currentTime, .03) },
    /** 0..1: la ola que está rompiendo ahora mismo. Con eso tapa los pasos (ciego.js) */
    ola() { const u = ctx.currentTime - tRompe; return sua(-.3, .15, u) * sua(3, 1.7, u) },
    voces: () => vivas.size, nombres: Object.keys(N) };
  return api
}
