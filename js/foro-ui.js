/* AQVILA — SV1: el Foro, puerta de la política de Roma (rediseño visual del Senado, maqueta V3 aprobada el 11/12).
   El botón «Senado» ya no abre una lista: acerca la cámara de TU ciudad a su foro y pone encima los lugares de la política,
   sobre los edificios que de verdad tienes (Curia en la cabecera del foro, edictos en su pórtico, erario en el almacén,
   tu carrera en la fuente, familias en las casas del frente, fiestas en el templo). Lo que no has construido sale como solar.
   Primer toque: la ficha con el dato clave. Segundo toque (o «Entrar»): la parte del Senado que toca.
   Mientras se está en el Foro la barra de abajo se esconde y queda el asa «La ciudad» para volver.
   La parte pura (datosForo, lugaresForo, buscaSolar) no toca el DOM y se prueba en Node (test/foro.test.js).
   Todo es licencia de juego: el reparto de lugares es una ayuda para orientarse, no una planta histórica. */

export const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const HUMOR_MAL = 30;   // por debajo, la familia sale con punto rojo (el mismo umbral que las crisis, D.CIVIL.humor)

/* ---------- lo que cambia con la partida ---------- */
export function datosForo(G, D) {
  const sb = G.senadoBandos ? G.senadoBandos() : null, sala = G.senadoSala ? G.senadoSala() : null, F = G.famaRoma ? G.famaRoma() : null;
  const act = sb ? sb.bandos.filter(b => b.activo) : [], al = (D && D.SENADO && D.SENADO.poder && D.SENADO.poder.aliado) || 60;
  /* los mismos que salen iluminados en la sala (SV2): tu casa y los bandos con humor de aliado, como G.poderFamilia */
  const total = sb ? sb.familia + act.reduce((a, b) => a + b.escanos, 0) : 0, apoyan = sb ? sb.familia + act.filter(b => b.humor >= al).reduce((a, b) => a + b.escanos, 0) : 0;
  const peor = act.length ? act.slice().sort((a, b) => a.humor - b.humor)[0] : null;
  const civil = G.civilEstado ? G.civilEstado() : null, umbral = (D && D.CIVIL && D.CIVIL.humor) || HUMOR_MAL;
  return {
    sala: !!sb, voto: !!sala, total, apoyan, familia: sb ? sb.familia : 0,
    peor: peor ? { id: peor.id, fam: peor.fam || peor.n, humor: peor.humor, col: peor.col, mal: peor.humor <= umbral } : null,
    edictos: [G.edictosUsados ? G.edictosUsados() : 0, F && F.edictos < 99 ? F.edictos : 0],
    fama: F && F.n ? { i: F.i, n: F.n, rom: ROMANOS[F.i - 1] || String(F.i) } : null,
    civil, epoca: G.epocaActiva ? G.epocaActiva() : null
  };
}

/* ---------- dónde va cada lugar (en el mundo: x, z y altura) ---------- */
const enForo = (F, u, w) => { const ca = Math.cos(F.ang || 0), sa = Math.sin(F.ang || 0), lx = u * F.w * 0.5, lz = w * F.d * 0.5; return [F.x + lx * ca - lz * sa, F.z + lx * sa + lz * ca]; };
const hecho = (E, tipo) => (E.edificios || []).find(e => e.tipo === tipo && !(e.obra > 0)) || null;
/* el solar del templo: el sitio libre más cercano al foro donde el juego dejaría levantarlo (nota = Ciudad.notaSitio) */
export function buscaSolar(E, nota, tipo) {
  const F = E && E.foro; if (!F || !nota) return null; tipo = tipo || 'templo';
  const L = [], R = 60, ox = F.x, oz = F.z;
  for (let x = ox - R; x <= ox + R; x += 4) for (let z = oz - R; z <= oz + R; z += 4) { const d = Math.hypot(x - ox, z - oz); if (d > Math.max(F.w, F.d) * 0.5 + 8) L.push([x, z, d]); }
  L.sort((a, b) => a[2] - b[2]);
  for (const q of L) { let n; try { n = nota(E, tipo, q[0], q[1]); } catch (e) { continue; } if (n && n.vale) return [q[0], q[1]]; }
  return null;
}
/* la lista de lugares: { id, rot, dato, aria, ancla: [x, z, dy] | null, va: pestaña del Senado | 'construir', aviso, solar, rojo } */
export function lugaresForo(E, d, solar) {
  const F = E && E.foro; if (!F) return [];
  const L = [], alm = hecho(E, 'almacen') || hecho(E, 'granero'), fu = hecho(E, 'fuente'), te = hecho(E, 'templo');
  const de = (n, a) => n + ' de ' + a;
  L.push({ id: 'curia', rot: 'CURIA', ancla: [...enForo(F, -1, -0.5), 12], va: d.voto ? 'hoy' : 'bandos', aviso: d.voto ? 'sello' : '',
    dato: (d.voto ? 'Hoy se vota · ' : '') + 'te apoyan ' + de(d.apoyan, d.total), aria: 'La Curia' + (d.voto ? ': hoy se vota' : '') + '. Te apoyan ' + de(d.apoyan, d.total) + ' senadores' });
  L.push({ id: 'edictos', rot: 'EDICTOS', ancla: [...enForo(F, 0.5, -1), 6], va: 'edictos',
    dato: d.edictos[1] ? de(d.edictos[0], d.edictos[1]) + ' puestos' : d.edictos[0] + (d.edictos[0] === 1 ? ' puesto' : ' puestos'), aria: 'El pórtico del foro: los edictos' });
  L.push({ id: 'erario', rot: 'ERARIO', ancla: alm ? [alm.x, alm.z, 10] : [...enForo(F, 1, 0), 6], va: 'plan', dato: 'Plan y ministros', aria: 'El erario: plan y ministros' });
  L.push({ id: 'carrera', rot: 'TU CARRERA', ancla: fu ? [fu.x, fu.z, 6] : [F.x, F.z, 3], va: 'carrera', dato: 'Tu casa: ' + d.familia + (d.familia === 1 ? ' escaño' : ' escaños'), aria: 'Tu carrera. Tu casa tiene ' + d.familia + ' escaños' });
  L.push({ id: 'familias', rot: 'FAMILIAS', ancla: [...enForo(F, 0.5, 1), 6], va: 'bandos', casa: d.peor ? d.peor.id : null, aviso: d.peor && d.peor.mal ? 'punto' : '',
    dato: d.peor ? d.peor.fam + ': humor ' + d.peor.humor : 'Aún no se reúnen', aria: 'Las casas de las familias' + (d.peor ? '. ' + d.peor.fam + ', humor ' + d.peor.humor : '') });
  if (te) L.push({ id: 'fiestas', rot: 'FIESTAS', ancla: [te.x, te.z, 12], va: 'fiestas', dato: 'Ya hay templo: convoca fiestas', aria: 'El templo: las fiestas' });
  else if (solar) L.push({ id: 'fiestas', rot: 'SOLAR · TEMPLO', ancla: [solar[0], solar[1], 2], va: 'construir', solar: true, dato: 'Levanta un templo: habrá fiestas', aria: 'Solar vacío: con un templo se abren las fiestas' });
  else L.push({ id: 'fiestas', rot: 'FIESTAS', ancla: null, va: 'fiestas', dato: 'Sin templo aún', aria: 'Las fiestas' });
  if (d.civil) L.push({ id: 'guerra', rot: 'CRISIS', ancla: null, va: 'civil', rojo: true,
    dato: d.civil.fase === 'aviso' ? 'Los ' + d.civil.fam + ' amenazan · ' + d.civil.quedan + (d.civil.quedan === 1 ? ' mes' : ' meses') : 'Los ' + d.civil.fam + ' no esperan: decide', aria: d.civil.crisis ? 'Crisis: ' + d.civil.crisis.n : 'Crisis' });
  if (d.epoca) L.push({ id: 'epoca', rot: 'ROMA DECIDE', ancla: null, va: 'epoca', rojo: true, dato: d.epoca.d.n, aria: 'Roma decide: ' + d.epoca.d.n });
  return L;
}

/* ---------- la pantalla ---------- */
const CSS = `
body.en-foro #tabs3,body.en-foro #ctop,body.en-foro #csheet,body.en-foro #linea,body.en-foro #bmarchas,body.en-foro #cubos,body.en-foro #cbtn,body.en-foro #cmenu,body.en-foro #cbar,body.en-foro #bui-fila,body.en-foro #bui-ley,body.en-foro #bui-ficha,body.en-foro .bui-etq,body.en-foro .bui-gotas,body.en-foro .mlabels{display:none!important}
#foro{position:absolute;inset:0;z-index:30;pointer-events:none;color:#f6e7bf;font-family:'EB Garamond',Georgia,serif}
#foro[hidden]{display:none}
#foro .fo-toldo{position:absolute;inset:0;pointer-events:auto;background:radial-gradient(120% 80% at 50% 56%,rgba(0,0,0,0) 50%,rgba(6,4,12,.55) 100%),linear-gradient(180deg,rgba(8,6,24,.62),rgba(8,6,24,.22) 16%,rgba(0,0,0,0) 28%,rgba(0,0,0,0) 78%,rgba(6,4,10,.85))}
#foro .fo-tit{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 58px);text-align:center;pointer-events:none}
#foro .fo-tit h1{margin:0;font-family:Cinzel,Georgia,serif;font-weight:700;font-size:28px;letter-spacing:.16em;text-indent:.16em;line-height:1;color:#fff0cf;text-shadow:0 2px 8px #000}
#foro .fo-tit p{margin:6px 0 0;font-size:16px;color:#e6d6b4;text-shadow:0 1px 3px #000}
#foro .fo-fama{position:absolute;right:12px;top:calc(env(safe-area-inset-top,0px) + 52px);pointer-events:auto;display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;color:#f6e7bf;font:13px 'EB Garamond',Georgia,serif;min-width:48px;min-height:44px;text-shadow:0 1px 2px #000;cursor:pointer}
#foro .fo-fama i{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 16px Cinzel,Georgia,serif;font-style:normal;color:#3a2a0a;background:radial-gradient(circle at 34% 26%,#fff3c0,#e0b54a 55%,#8a6115);box-shadow:0 0 0 2px #fbeaa8,0 3px 6px rgba(0,0,0,.7)}
#foro .fo-l{position:absolute;left:0;top:0;pointer-events:auto;min-width:44px;min-height:44px;padding:0;border:0;background:none;color:inherit;display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent;cursor:pointer}
#foro .fo-l span{position:relative;white-space:nowrap;padding:4px 9px 3px;border-radius:3px;font:700 13px/16px Cinzel,Georgia,serif;letter-spacing:.1em;color:#fff0cf;background:rgba(16,10,22,.82);box-shadow:inset 0 0 0 1px rgba(241,200,74,.55),0 2px 5px rgba(0,0,0,.6);transition:box-shadow .2s,transform .2s}
#foro .fo-l.rojo span{color:#ffd2c6;background:rgba(70,12,8,.88);box-shadow:inset 0 0 0 1px #e0533f,0 2px 5px rgba(0,0,0,.6)}
#foro .fo-l.solar span{background:rgba(20,12,8,.6);box-shadow:inset 0 0 0 1px rgba(246,231,191,.7)}
#foro .fo-l.solar::before{content:'';position:absolute;left:50%;top:50%;width:96px;height:62px;transform:translate(-50%,-42%);border:2px dashed rgba(246,231,191,.75);border-radius:4px;background:rgba(20,12,8,.25);pointer-events:none}
#foro .fo-l.on span{transform:scale(1.06);box-shadow:inset 0 0 0 2px #f1c84a,0 0 16px 2px rgba(255,200,90,.55)}
#foro .fo-l:focus-visible span{outline:2px solid #f1c84a;outline-offset:2px}
#foro .fo-l b{position:absolute;right:-10px;top:-10px;width:18px;height:18px;border-radius:50%;pointer-events:none}
#foro .fo-l b.sello{border-radius:47% 53% 55% 45%/52% 46% 54% 48%;background:radial-gradient(circle at 34% 28%,#f0705c,#b3261c 52%,#5e0d09);box-shadow:inset 0 -2px 3px rgba(0,0,0,.45),0 2px 4px rgba(0,0,0,.7)}
#foro .fo-l b.punto{width:14px;height:14px;right:-7px;top:-7px;background:radial-gradient(circle at 35% 30%,#ff9a86,#e0331f 60%,#7a1208);box-shadow:0 0 8px 2px rgba(255,80,50,.8)}
#foro .fo-l b{animation:fo-golpe 1.8s ease-in-out infinite}
@keyframes fo-golpe{50%{transform:scale(1.2)}}
#foro .fo-ficha{position:absolute;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 120px);max-width:420px;margin:0 auto;pointer-events:auto;box-sizing:border-box;padding:10px 14px;background:linear-gradient(180deg,rgba(24,16,30,.94),rgba(12,8,18,.94));border-top:2px solid #f1c84a;box-shadow:0 8px 18px rgba(0,0,0,.8);display:flex;align-items:center;gap:10px;text-align:left;transition:opacity .2s,transform .2s}
#foro .fo-ficha[hidden]{display:flex;opacity:0;transform:translateY(-8px);pointer-events:none}
#foro .fo-ficha div{flex:1;min-width:0}
#foro .fo-ficha h3{margin:0;font:700 16px Cinzel,Georgia,serif;letter-spacing:.1em;color:#fff0cf}
#foro .fo-ficha p{margin:3px 0 0;font-size:17px;font-weight:600;line-height:1.15;color:#f6e7bf}
#foro .fo-ficha button{flex:none;min-height:44px;padding:0 14px;border:0;border-radius:4px;font:700 14px Cinzel,Georgia,serif;letter-spacing:.06em;color:#2a1a06;background:linear-gradient(#f3d47a,#c99a35);box-shadow:inset 0 0 0 1px #7a5512,0 2px 5px rgba(0,0,0,.6);cursor:pointer}
#foro .fo-asa{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);transform:translateX(-50%);pointer-events:auto;min-width:200px;min-height:48px;padding:0 26px;border-radius:26px;border:0;font:700 16px Cinzel,Georgia,serif;letter-spacing:.14em;color:#f6e7bf;background:linear-gradient(#4a3417,#22170a);box-shadow:inset 0 0 0 2px #b8862b,0 4px 12px rgba(0,0,0,.7);cursor:pointer}
#foro .fo-asa::before{content:'⌄';margin-right:10px;font-family:Georgia,serif}
@media (prefers-reduced-motion:reduce){#foro .fo-l b{animation:none}#foro .fo-ficha,#foro .fo-l span{transition:none}}`;

/* ctx: { G, D, Ciudad, ui: { setTab, senado(t), construir(tipo), render } } */
export function montarForo(ctx) {
  const U = window.UI, G = ctx.G, D = ctx.D;
  if (!document.getElementById('foro-css')) { const st = document.createElement('style'); st.id = 'foro-css'; st.textContent = CSS; document.head.appendChild(st); }
  const app = document.getElementById('app') || document.body;
  const raiz = document.createElement('div'); raiz.id = 'foro'; raiz.hidden = true; raiz.setAttribute('role', 'region'); raiz.setAttribute('aria-label', 'El Foro de tu ciudad');
  raiz.innerHTML = '<div class="fo-toldo"></div><div class="fo-tit"><h1>FORO</h1><p></p></div><button type="button" class="fo-fama" hidden></button><div class="fo-lugares"></div>' +
    '<div class="fo-ficha" hidden aria-live="polite"><div><h3></h3><p></p></div><button type="button">Entrar</button></div><button type="button" class="fo-asa" aria-label="Volver a la ciudad">LA CIUDAD</button>';
  app.appendChild(raiz);
  const $q = s => raiz.querySelector(s), capa = $q('.fo-lugares'), ficha = $q('.fo-ficha'), fama = $q('.fo-fama');
  const est = { activo: false, L: [], els: [], sel: null, camPrev: null, firma: '', raf: 0, solar: null, cid: null };

  const vista = () => U && U.cityV && U.cityV.listo ? U.cityV : null;
  const ciudadE = () => { try { return G.ciudadE ? G.ciudadE(U.city) : null; } catch (e) { return null; } };
  /* se puede entrar si la ciudad del jugador (romana) tiene foro y la vista 3D está lista */
  function puede() { const E = ciudadE(), c = G.state && G.state.cities && G.state.cities[U.city]; return !!(vista() && E && E.foro && c && c.owner === 'roma' && !(G.polis && G.polis())); }

  function encuadrar(E) {
    const V = vista(), F = E.foro, r = V.host.getBoundingClientRect(), obj = [r.left + r.width * 0.55, r.top + r.height * 0.52];
    let tx = F.x, tz = F.z; const D0 = Math.max(120, Math.min(190, Math.max(F.w, F.d) * 3.2)), AZ = V.camObj().az;
    const m = (x, z) => { V.mirar(x, z, D0, AZ); const p = V.aPantalla(F.x, F.z, 0); return [p.x, p.y]; };
    for (let i = 0; i < 5; i++) {   // la cámara se mueve hasta que el foro cae donde la maqueta lo pone (un poco a la derecha del centro)
      const p0 = m(tx, tz), px = m(tx + 4, tz), pz = m(tx, tz + 4), a = (px[0] - p0[0]) / 4, b = (pz[0] - p0[0]) / 4, c = (px[1] - p0[1]) / 4, d = (pz[1] - p0[1]) / 4, det = a * d - b * c;
      if (Math.abs(det) < 1e-6) break; const ex = obj[0] - p0[0], ey = obj[1] - p0[1]; tx += (d * ex - b * ey) / det; tz += (-c * ex + a * ey) / det;
    }
    m(tx, tz);
  }

  function pintar() {
    const E = ciudadE(); if (!E) return; const d = datosForo(G, D);
    if (est.cid !== U.city) { est.cid = U.city; est.solar = buscaSolar(E, ctx.Ciudad && ctx.Ciudad.notaSitio); }
    est.L = lugaresForo(E, d, est.solar);
    $q('.fo-tit p').textContent = est.L.some(l => l.id === 'fiestas' && !l.solar && l.ancla) ? 'Tu foro ha crecido.' : 'Tu foro crece con tu ciudad.';
    fama.hidden = !d.fama; if (d.fama) { fama.innerHTML = '<i>' + d.fama.rom + '</i>Fama'; fama.setAttribute('aria-label', 'Fama de Roma: ' + d.fama.n + ', nivel ' + d.fama.i); }
    capa.replaceChildren(); est.els = est.L.map(l => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fo-l' + (l.rojo ? ' rojo' : '') + (l.solar ? ' solar' : ''); b.dataset.id = l.id; b.setAttribute('aria-label', l.aria);
      const s = document.createElement('span'); s.textContent = l.rot; if (l.aviso) { const i = document.createElement('b'); i.className = l.aviso; s.appendChild(i); } b.appendChild(s);
      capa.appendChild(b); return b;
    });
    if (est.sel && !est.L.some(l => l.id === est.sel)) elegir(null); else if (est.sel) elegir(est.sel, true);
    est.firma = ''; colocar();
  }
  /* sin ancla o fuera de la vista: a la columna de la izquierda, una debajo de otra */
  function colocar() {
    const V = vista(); if (!V) return; const r = V.host.getBoundingClientRect(), W = r.width, H = r.height; let fila = 0; const puestos = [];
    est.L.forEach((l, i) => {
      const e = est.els[i]; if (!e) return; const w = e.offsetWidth || 110, h = e.offsetHeight || 44; let x, y;
      const p = l.ancla ? V.aPantalla(l.ancla[0], l.ancla[1], l.ancla[2]) : null;
      if (p && p.ok && p.y - r.top > 150 && p.y - r.top < H - 90) { x = p.x - r.left - w / 2; y = p.y - r.top - h / 2; }
      else { x = 8; y = 168 + fila++ * 52; }
      x = Math.max(4, Math.min(W - w - 4, x));
      /* que dos rótulos no se pisen: el que llega después baja lo justo (sin salirse por abajo) */
      for (let k = 0; k < 8; k++) { const q = puestos.find(o => x < o.x + o.w + 4 && o.x < x + w + 4 && y < o.y + o.h + 4 && o.y < y + h + 4); if (!q) break; y = q.y + q.h + 6; }
      y = Math.min(H - 150, y); puestos.push({ x, y, w, h });
      e.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
    });
  }
  function elegir(id, quieto) {
    est.sel = id; est.els.forEach(e => e.classList.toggle('on', e.dataset.id === id));
    const l = est.L.find(x => x.id === id); if (!l) { ficha.hidden = true; return; }
    ficha.querySelector('h3').textContent = l.rot; ficha.querySelector('p').textContent = l.dato;
    ficha.querySelector('button').textContent = l.va === 'construir' ? 'Construir' : 'Entrar'; ficha.hidden = false;
  }
  function entrar(id) {
    const l = est.L.find(x => x.id === id); if (!l) return;
    if (l.va === 'construir') { cerrar(); if (ctx.ui.construir) ctx.ui.construir('templo'); return; }
    salir(false); ctx.ui.senado(l.va, l);
  }
  capa.addEventListener('click', e => { const b = e.target.closest('.fo-l'); if (!b) return; e.stopPropagation(); if (est.sel === b.dataset.id) entrar(b.dataset.id); else elegir(b.dataset.id); });
  ficha.querySelector('button').addEventListener('click', e => { e.stopPropagation(); if (est.sel) entrar(est.sel); });
  $q('.fo-toldo').addEventListener('click', () => elegir(null));
  fama.addEventListener('click', e => { e.stopPropagation(); salir(false); ctx.ui.senado('fama'); });
  $q('.fo-asa').addEventListener('click', () => cerrar());

  function tick() {
    est.raf = 0; if (!est.activo) return;
    if (!U || U.tab !== 'city' || U.cityList || !vista()) { salir(true); return; }
    const f = vista().firma(); if (f !== est.firma) { est.firma = f; colocar(); }
    est.raf = requestAnimationFrame(tick);
  }
  /* entra en el Foro: false si no se puede (sin vista 3D o ciudad sin foro): entonces ui.js abre el Senado de siempre */
  function abrir() {
    if (!puede()) return false;
    U.foro = true; document.body.classList.add('en-foro'); ctx.ui.setTab('city');
    const V = vista(), c = V.camObj(); est.camPrev = { tx: c.tx, tz: c.tz, d: c.d, az: c.az };
    est.activo = true; raiz.hidden = false; est.sel = null; ficha.hidden = true; est.cid = null;
    try { encuadrar(ciudadE()); } catch (e) { /* la cámara se queda donde estaba */ }
    pintar(); if (!est.raf) est.raf = requestAnimationFrame(tick); return true;
  }
  /* sale del Foro; volver = true deja la cámara como estaba antes de entrar */
  function salir(volver) {
    if (!est.activo) return; est.activo = false; U.foro = false; raiz.hidden = true; document.body.classList.remove('en-foro'); est.sel = null;
    if (est.raf) { cancelAnimationFrame(est.raf); est.raf = 0; }
    const V = vista(), p = est.camPrev; if (volver && V && p) V.mirar(p.tx, p.tz, p.d, p.az); est.camPrev = null;
  }
  function cerrar() { salir(true); if (ctx.ui.render) ctx.ui.render(); }
  const api = { abrir, cerrar, salir, pintar, get activo() { return est.activo; }, get lugares() { return est.L.slice(); } };
  window.ForoUI = api; return api;
}
