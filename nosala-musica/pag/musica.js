// La música de Nosala. Sin dependencias. No es un fondo: dice cosas. Las piezas salen de compone.py (musica.json + un mp3 por pieza).
//   const mu = await musica({ctx, lee, salida});   en cada cuadro o 10 veces por segundo: mu.pon({peligro, dios, ira, cueva, dentro, lado, dia}); mu.tic();
//   todo de 0 a 1 menos lado (-1 izquierda, 1 derecha: de dónde viene la cueva). Lo que no se diga se queda como estaba.
//   mu.recuerdo() lo toca entero; mu.mundo = {vol, corte}: cuánto deben callarse el mar y el viento (lo aplica quien los lleva); mu.dice = qué se está oyendo.
// Regla de la casa: el silencio también avisa. En calma suena poco; si algo dura, se va apagando solo; y la lira se corta a media frase cuando algo te mira.
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sua = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t) }, DB = x => 10 ** (x / 20);
// volumen de cada familia, en dB. Aquí se afina la mezcla
export const MEZCLA = { lira: -9, siringa: -15, suspiro: -12, muerde: -15, voz: -12, llama: -14, recuerdo: -8, inquieto: -6, peligro: -3.5, 'dios-calma': -3, 'dios-ira': -3.5, cueva: -4, parche: -13, fuerte: -13, sordo: -13, dedo: -17 };
export async function musica({ ctx, salida, lee = async f => (await fetch('s/' + f)).arrayBuffer(), pausas = 1, azar = Math.random, alCargar } = {}) {
  salida ||= ctx.destination; const ind = JSON.parse(new TextDecoder().decode(await lee('musica.json'))), B = {}; let van = 0; const nombres = Object.keys(ind);
  await Promise.all(nombres.map(async n => { B[n] = await ctx.decodeAudioData(await lee(n + '.mp3')); alCargar?.(++van / nombres.length) }));
  const az = (a, b) => a + azar() * (b - a), G = (v, a) => { const g = ctx.createGain(); g.gain.value = v; if (a) g.connect(a); return g };
  const total = G(1, salida), hueco = G(1, total); // hueco: el que se cierra de golpe en el susto
  const frases = G(1, hueco), lechos = G(1, hueco), piel = G(1, hueco), memoria = G(1, total);
  // la cueva: un eco de piedra, calculado; solo recibe cuando estás dentro
  const eco = ctx.createConvolver(), ecoG = G(0, eco); { const n = Math.round(ctx.sampleRate * 3.2), b = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const t = i / ctx.sampleRate; y += (Math.random() * 2 - 1 - y) * (.32 * Math.exp(-t * 1.1) + .03); d[i] = y * Math.exp(-2.3 * t) * Math.min(1, t / .03) } for (const [s, v] of [[.043, .5], [.071, .4], [.113, .32], [.19, .22]]) d[Math.round((s + c * .006) * ctx.sampleRate)] += v } eco.buffer = b } const ecoS = G(.8, hueco); eco.connect(ecoS); frases.connect(ecoG); piel.connect(ecoG);
  const va = (P, v, t) => { if (Math.abs((P._v ?? 1e9) - v) > .002) { P._v = v; P.setTargetAtTime(v, ctx.currentTime, t) } };
  // lechos: giran siempre, a volumen cero hasta que hacen falta
  const L = {}; for (const n of ['inquieto', 'peligro', 'dios-calma', 'dios-ira', 'cueva']) { const s = ctx.createBufferSource(), g = G(0); s.buffer = B[n]; s.loop = true; [s.loopStart, s.loopEnd] = ind[n].lazo; s.connect(g); if (n === 'cueva' && ctx.createStereoPanner) { L.lado = ctx.createStereoPanner(); g.connect(L.lado); L.lado.connect(lechos) } else g.connect(lechos); s.start(0, ind[n].lazo[0] + azar() * 5); L[n] = g }
  const V = { peligro: 0, dios: 0, ira: 0, cueva: 0, dentro: 0, lado: 0, dia: 1 }, S = { ...V }, vivas = new Set(), ult = {};
  function toca(n, bus, db, { tono = 1, lado = 0, t = 0 } = {}) {
    const s = ctx.createBufferSource(), g = G(DB(db)); s.buffer = B[n]; s.playbackRate.value = tono; s.connect(g); let p; if (lado && ctx.createStereoPanner) { p = ctx.createStereoPanner(); p.pan.value = lado; g.connect(p); p.connect(bus) } else g.connect(bus);
    const z = { n, fin: Math.max(ctx.currentTime, t) + ind[n].seg / tono, corta(x = .5) { if (z.ya) return; z.ya = 1; vivas.delete(z); g.gain.setTargetAtTime(0, ctx.currentTime, x / 3); s.stop(ctx.currentTime + x * 2) } }; s.onended = () => { vivas.delete(z); s.disconnect(); (p || g).disconnect() }; if (ind[n].seg > 3.5) vivas.add(z); s.start(t); return z }
  // elige sin repetir las últimas
  const elige = f => { const k = nombres.filter(n => n.replace(/\d+$/, '') === f), u = ult[f] ||= [], q = k.filter(n => !u.includes(n)), n = q[Math.floor(azar() * q.length)]; u.push(n); if (u.length > Math.min(3, k.length - 1)) u.shift(); return n };
  const una = (f, bus, o) => toca(elige(f), bus, MEZCLA[o?.m || f.replace(/^.*-/, '')] + (o?.db || 0), o);
  let ta = -1, fase = 0, tLira = 0, tMuerde = 0, tVoz = 0, tLlama = 0, tPaso = 0, paso = 0, pico = 0, callado = -99, susto = -99, cuentaF = 0, rec = null, habia = false, quieto = 0, ref = { ...V }, recien = 0;
  const m = { V, S, total, mundo: { vol: 1, corte: 20000 }, dice: 'silencio', pon(o) { for (const k in V) if (o[k] !== undefined) V[k] = o[k] }, nivel(v, s = .1) { total.gain.setTargetAtTime(v, ctx.currentTime, s) },
    recuerdo() { if (rec && !rec.ya && ctx.currentTime < rec.fin) return; for (const z of [...vivas]) z.corta(1.5); rec = toca('recuerdo', memoria, MEZCLA.recuerdo, { t: ctx.currentTime + 1.2 }) },
    otroSusto() { susto = -99 }, // el susto solo vale una vez cada 30 segundos; esto lo perdona
    calla() { rec?.corta(.8); for (const z of [...vivas]) z.corta(.8) }, tic };
  function tic() {
    const t = ctx.currentTime, dt = ta < 0 ? .1 : t - ta; if (dt < .04 && ta >= 0) return; if (ta < 0) { tLira = t + .4; tPaso = t } ta = t;
    // el susto: de tranquilo a encima de golpe. Un segundo de nada, y luego el golpe
    if (V.peligro > .75 && S.peligro < .35 && t - susto > 30 && ctx.currentTime > 1) { susto = t; for (const z of [...vivas]) z.corta(.12); hueco.gain.cancelScheduledValues(t); hueco.gain.setTargetAtTime(0, t, .03); hueco.gain.setTargetAtTime(1, t + 1.1, .02); toca(elige('fuerte'), hueco, MEZCLA.fuerte + 5, { t: t + 1.15 }); una('muerde', frases, { t: t + 1.25, db: 2 }); tMuerde = t + 7; tPaso = t + 2.2; S.peligro = .8 }
    // el miedo sube deprisa y baja despacio
    for (const k in V) { const T = k === 'peligro' ? (V[k] > S[k] ? .9 : 4) : k === 'dios' ? 2.2 : k === 'lado' ? .4 : 1.5; S[k] += (V[k] - S[k]) * (1 - Math.exp(-dt / T)) }
    const { peligro: p, dios: d, ira, cueva: c, dentro, lado, dia } = S; pico = Math.max(p, pico * Math.exp(-dt / 25));
    // cansancio: lo que dura sin cambiar se va apagando a la mitad, y vuelve cuando algo se mueve
    let cam = 0; for (const k of ['peligro', 'dios', 'ira', 'cueva', 'dentro']) cam = Math.max(cam, Math.abs(V[k] - ref[k])); if (cam > .1) { ref = { ...V }; quieto = 0 } else quieto += dt; const can = 1 - .5 * sua(25, 60, quieto);
    const enRec = rec && !rec.ya && t < rec.fin - 3; if (enRec && p > .5) rec.corta(.4); const cede = enRec ? .06 : 1;
    // fases con holgura, para no ir y venir en la raya
    const F = [0, .28, .58, .84]; let nf = fase; while (nf < 3 && p > F[nf + 1]) nf++; while (nf > 0 && p < F[nf] - .07) nf--;
    if (nf > 0 && fase === 0) for (const z of [...vivas]) if (/lira|siringa|suspiro/.test(z.n)) z.corta(.35); // la lira se corta: algo te mira
    if (nf >= 2) habia = true; if (nf === 0 && habia) { habia = false; if (!enRec) una('suspiro', frases); tLira = t + 9.5 + az(5, 9) * pausas } if (nf === 0 && fase > 0 && tLira < t + 5) tLira = t + 5; fase = nf;
    va(lechos.gain, cede, .5); va(piel.gain, cede, .3); va(frases.gain, cede, .5);
    va(L.inquieto.gain, DB(MEZCLA.inquieto) * sua(.18, .42, p) * (1 - .55 * sua(.55, .85, p)) * can, .4); va(L.peligro.gain, DB(MEZCLA.peligro) * sua(.5, .92, p) * (.6 + .4 * can), .4);
    const dv = sua(.08, .85, d) * can * (1 - .3 * sua(.6, 1, p)); va(L['dios-calma'].gain, DB(MEZCLA['dios-calma']) * dv * Math.cos(ira * Math.PI / 2), .5); va(L['dios-ira'].gain, DB(MEZCLA['dios-ira']) * dv * Math.sin(ira * Math.PI / 2), .5);
    va(L.cueva.gain, DB(MEZCLA.cueva) * sua(.05, .9, c) * (.55 + .45 * can) * (1 - .35 * sua(.5, 1, p)), .4); if (L.lado) va(L.lado.pan, lado * .8 * (1 - dentro), .2); va(ecoG.gain, dentro * .55, .4);
    m.mundo.vol = (1 - .5 * sua(.2, .75, p)) * (1 - .55 * d) * (1 - .8 * dentro) * (1 - .25 * c) * (enRec ? .3 : 1) * (t - susto < 1.3 ? .04 : 1); m.mundo.corte = Math.min(20000 * (.05 ** Math.max(dentro, .8 * d * (.4 + .6 * ira))), enRec ? 500 : 2e4);
    if (enRec) { m.dice = 'recuerdo'; return }
    const libre = ![...vivas].some(z => /lira|siringa|suspiro/.test(z.n));
    if (fase === 0 && d < .4 && dentro < .5 && libre) { if (!recien) { recien = 1; if (cuentaF) tLira = Math.max(tLira, t + az(7, 16) * pausas * (cuentaF % 4 === 0 ? 2.2 : 1)) } if (t >= tLira) { recien = 0; const caña = dia > .5 && cuentaF % 3 === 2; cuentaF++; una(caña ? 'siringa' : 'lira', frases, { db: c > .3 ? -4 : 0 }) } }
    if (fase === 0 && (d >= .4 || dentro >= .5)) tLira = Math.max(tLira, t + 4);
    if (fase >= 2 && t > tMuerde) { if (tMuerde) una('muerde', frases, { db: fase === 3 ? 0 : -4 }); tMuerde = t + (fase === 3 ? az(5, 8) : az(9, 15)) }
    if (d > .2 && t > tVoz) { const n = ira > .5 ? 'dios-voz1' : ['dios-voz2', 'dios-voz3'][Math.floor(azar() * 2)]; toca(n, frases, MEZCLA.voz + 6 * (Math.min(1, d + .3) - 1)); tVoz = t + az(15, 24) }
    if (c > .12 && fase < 2 && t > tLlama) { una('cueva-llama', frases, { lado: lado * .8 * (1 - dentro), db: -8 * (1 - Math.min(1, c * 1.5)) }); tLlama = t + az(14, 24) }
    // el parche, en cinco (largo-corto-largo, el pie crético): del pulso suelto a la persecución
    if (fase > 0) { if (tPaso < t - .3) { tPaso = t + .05; paso = 0 } while (tPaso < t + .2) { const k = paso % 5, h = Math.max(t, tPaso + az(-.008, .008)), o = db => ({ t: h, db: db + az(-1.5, .5), tono: az(.985, 1.015) });
        if (fase === 1) { if (k === 0) una('sordo', piel, o(-6 + 8 * p)); if (k === 3) una('sordo', piel, o(-12 + 8 * p)) }
        else { if (k === 0) una(fase === 3 ? 'fuerte' : 'parche', piel, o(fase === 3 ? 0 : 0)); if (k === 2) una('sordo', piel, o(-3)); if (k === 3) una('parche', piel, o(-3)); if (fase === 3 && (k === 1 || k === 4)) una('dedo', piel, o(k === 4 ? 0 : -4)) }
        tPaso += fase === 1 ? .46 - .1 * p : .36 - .1 * sua(.55, 1, p); paso++ } }
    m.dice = t - susto < 1.3 ? 'susto' : fase ? ['', 'inquieto', 'peligro', 'encima'][fase] : d > .2 ? (ira > .5 ? 'ira' : 'dios') : dentro > .5 ? 'dentro' : c > .12 ? 'cueva' : [...vivas].some(z => /suspiro/.test(z.n)) ? 'suspiro' : [...vivas].some(z => /lira|siringa/.test(z.n)) ? 'calma' : 'silencio'
  }
  return m
}
