// Pisadas de Nosala, de fondo: cada suelo suena distinto, no se repite la misma seguida y, si llevas rato igual, se apagan solas.
//   const pi = pisadas(ctx, salida, async n => (await fetch('pisadas/' + n)).arrayBuffer(), catalogo);  await pi.listo;
//   en cada apoyo del pie:  pi.pisa('arena', { v: velocidad m/s, izq, agach, x: -1..1 })
//   suelos: arena, arena-mojada, tierra, camino, cesped, campo, hojarasca, roca, madera, agua, barro
export function pisadas(ctx, salida, lee, cat) {
  const B = {}, bolsa = {}, ult = {}, fijo = { n: '', k: 0 }, r = (a, b) => a + (b - a) * Math.random();
  const listo = Promise.all(Object.entries(cat).map(async ([n, c]) => { B[n] = await Promise.all(c.archivos.map(async f => ctx.decodeAudioData(await lee(f)))); }));
  // una bolsa barajada: salen todas antes de repetir, y la primera de la bolsa nueva no es ninguna de las tres últimas
  const saca = n => { let b = bolsa[n]; if (!b?.length) { b = bolsa[n] = B[n].map((_, i) => i).sort(() => Math.random() - .5); const u = ult[n] || []; b.sort((p, q) => u.includes(q) - u.includes(p)); } const i = b.pop(); ult[n] = [...(ult[n] || []), i].slice(-3); return B[n][i]; };
  const suena = (n, { vol, tono, corte, x = 0 }) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = saca(n); s.playbackRate.value = tono; f.type = 'lowpass'; f.frequency.value = corte; g.gain.value = vol; p.pan.value = x; s.connect(f).connect(g).connect(p).connect(salida); s.start(); s.onended = () => p.disconnect(); };
  function pisa(suelo, { v = 1.4, izq = false, agach = false, x = 0, mezcla = null } = {}) {
    const corre = v > 2.4, n = corre && B[suelo + '-corre'] ? suelo + '-corre' : suelo; if (!B[n]) return;
    // más deprisa, más fuerte y más brillante; agachado, casi nada. El izquierdo y el derecho no pesan igual
    const k = Math.min(1, Math.max(0, (v - .6) / 4.5)), cansa = (fijo.n === n ? fijo.k++ : (fijo.n = n, fijo.k = 0), agach ? 0 : -5 * Math.min(1, Math.max(0, (fijo.k - 5) / 12))), db = -2 + 7 * k + cansa + (agach ? -8 : 0) + r(-1.5, 1.5) + (izq ? .5 : -.5), corte = (agach ? 1500 : 3200 + 3800 * k) * r(.85, 1.15), tono = (izq ? .985 : 1.015) * r(.95, 1.05) * (corre ? 1.02 : 1);
    const o = { vol: 10 ** (db / 20), tono, corte, x: x + (izq ? -.07 : .07) };
    // en la raya entre dos suelos suenan los dos: mezcla = ['cesped', 0..1]
    if (mezcla && B[mezcla[0]]) { suena(n, { ...o, vol: o.vol * Math.sqrt(1 - mezcla[1]) }); suena(mezcla[0], { ...o, vol: o.vol * Math.sqrt(mezcla[1]) }); } else suena(n, o);
  }
  return { listo, pisa };
}
