/* AQVILA · CAMPAÑA DE ALEJANDRO — pantalla, para ordenador (se diseña a 1366×768; en pequeño también cabe).
   Script clásico. Al cargar solo pone la entrada en la portada; el estilo, los datos y las reglas se piden al abrirla.
   Reglas: js/alejandro.js. Textos: js/alejandro-datos.js. Las batallas en 3D son las de siempre (js/ui-mando.js).
   Láminas, retratos y mapa: assets/alejandro/ (ver LICENSE.txt). API de pruebas: window.UIAlejandro = { abrir, cerrar, estado, pinta }. */
(function () {
  'use strict';
  const BASE = 'assets/alejandro/', esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  /* glosario: explica la primera vez que sale cada palabra en la pantalla. No se explica a quien ya tiene su retrato delante */
  let dichas = new Set(), glos = null;
  const gl = t => { if (!glos) glos = A.D.GLOSARIO.map(g => [new RegExp('(^|[^\\p{L}])(' + g[0] + ')(?![\\p{L}])', 'u'), g[1], g[0]]);
    let h = esc(t); const pon = []; for (const [re, d, k] of glos) if (!dichas.has(k) && re.test(h)) { dichas.add(k); h = h.replace(re, (m, a, b) => { pon.push('<span class="alj-gl" tabindex="0" data-nota="' + esc(d) + '">' + b + '</span>'); return a + '\u0001' + (pon.length - 1) + '\u0002'; }); }
    return h.replace(/\u0001(\d+)\u0002/g, (m, i) => pon[+i]); };
  const tx = v => typeof v === 'function' ? v(s) : v;
  const mil = n => String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const MAPA = { X0: 17, X1: 79, Y0: 22, Y1: 45.5, W: 3840, H: 1774 }, my = b => Math.log(Math.tan(Math.PI / 4 + b * Math.PI / 360));
  const punto = l => { const [lo, la] = A.D.LUGARES[l]; return [(lo - MAPA.X0) / (MAPA.X1 - MAPA.X0) * MAPA.W, (my(MAPA.Y1) - my(la)) / (my(MAPA.Y1) - my(MAPA.Y0)) * MAPA.H]; };
  let A = null, el = null, s = null, antes = null, relojCarga = 0;
  const V = { panel: null, tab: 'cuerpo', portada: true, plan: null, aviso: '', luchando: false, dif: 'general', seguro: false };

  /* ---------- carga perezosa ---------- */
  const guion = u => new Promise((si, no) => { const e = document.createElement('script'); e.src = u; e.onload = si; e.onerror = () => no(new Error(u)); document.head.appendChild(e); });
  async function carga() {
    if (!document.getElementById('alj-css')) await new Promise(si => { const l = document.createElement('link'); l.id = 'alj-css'; l.rel = 'stylesheet'; l.href = 'css/alejandro.css'; l.onload = l.onerror = si; document.head.appendChild(l); });
    if (!window.AlejandroDatos) await guion('js/alejandro-datos.js');
    if (!window.Alejandro) await guion('js/alejandro.js');
    A = window.Alejandro;
  }
  async function abrir() {
    await carga();
    if (!el) {
      el = document.createElement('div'); el.id = 'alj'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Campaña de Alejandro Magno'); document.body.appendChild(el);
      el.addEventListener('click', toque); for (const v of ['mouseover', 'focusin']) el.addEventListener(v, nota); for (const v of ['mouseout', 'focusout']) el.addEventListener(v, () => { if (globo) globo.hidden = true; }); document.addEventListener('keydown', tecla);
    }
    s = A.carga(); V.portada = true; V.panel = null; V.seguro = false; el.hidden = false; pinta();
  }
  function cerrar() { if (el) el.hidden = true; clearInterval(relojCarga); }

  /* ---------- la nota que explica una palabra o un medidor ---------- */
  let globo = null;
  function nota(ev) {
    const q = ev.target.closest && ev.target.closest('[data-nota]'); if (!q) return;
    if (!globo) { globo = document.createElement('div'); globo.className = 'alj-globo'; globo.setAttribute('role', 'tooltip'); }
    if (globo.parentNode !== el) el.appendChild(globo); globo.textContent = q.dataset.nota; globo.hidden = false;
    const r = q.getClientRects()[0], g = globo.getBoundingClientRect(), k = g.width / globo.offsetWidth || 1, arriba = r.top > g.height + 80;
    globo.style.left = Math.max(12, Math.min(innerWidth - g.width - 12, r.left + r.width / 2 - g.width / 2)) / k + 'px'; globo.style.top = (arriba ? r.top - g.height - 8 : r.bottom + 8) / k + 'px';
  }

  /* ---------- mandos ---------- */
  function tecla(e) {
    if (!el || el.hidden || V.luchando) return;
    if (e.key === 'Escape') { e.stopPropagation(); if (V.panel) { V.panel = null; pinta(); } else if (!V.portada) { V.portada = true; pinta(); } else cerrar(); return; }
    if (e.key === 'Tab') { const L = [...(el.querySelector('.alj-panel') || el).querySelectorAll('button:not(:disabled),[tabindex="0"]')], a = L[0], z = L[L.length - 1]; if (L.length && (!el.contains(document.activeElement) || document.activeElement === (e.shiftKey ? a : z))) { (e.shiftKey ? z : a).focus(); e.preventDefault(); } }
    if (V.portada || V.panel) return;
    if (/^[1-4]$/.test(e.key)) { const b = el.querySelectorAll('[data-al^="op:"],[data-al^="plan:"]')[+e.key - 1]; if (b) { b.click(); e.preventDefault(); } }
    else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button,[data-nota]'))) { const b = el.querySelector('[data-al="sigue"]'); if (b) { b.click(); e.preventDefault(); } }
  }
  function toque(ev) {
    const b = ev.target.closest('[data-al]'); if (!b || b.disabled) return;
    const v = b.dataset.al, i = v.indexOf(':'), k = i < 0 ? v : v.slice(0, i), x = i < 0 ? '' : v.slice(i + 1);
    switch (k) {
      case 'salir': return cerrar();
      case 'menu': V.portada = true; V.panel = null; break;
      case 'dif': V.dif = x; break;
      case 'nueva': if (s && s.fase !== 'fin' && !V.seguro) { V.seguro = true; break; } s = A.entra(A.nueva(V.dif)); A.guarda(s); V.portada = false; V.seguro = false; V.plan = null; break;
      case 'continua': V.portada = false; V.plan = null; if (s.fase === 'lucha') s.fase = 'escena'; break;
      case 'op': A.elige(s, +x); A.guarda(s); break;
      case 'plan': V.plan = +x; break;
      case 'sigue':
        if (s.fase === 'cap') A.empieza(s); else if (s.fase === 'parte') { delete s.antes; A.trasBatalla(s, 'sigue'); } else A.sigue(s);
        V.plan = null; A.guarda(s); break;
      case 'lucha': return lucha();
      case 'resuelve': return resuelve();
      case 'repite': A.trasBatalla(s, 'repite', s.antes); A.guarda(s); V.plan = null; break;
      case 'acepta': delete s.antes; A.trasBatalla(s, 'acepta'); A.guarda(s); break;
      case 'panel': V.panel = V.panel === x ? null : x; break;
      case 'tab': V.tab = x; break;
      case 'cierra': V.panel = null; break;
      default: return;
    }
    pinta();
  }

  /* ---------- batallas ---------- */
  const copia = () => { const q = JSON.parse(JSON.stringify(s)); delete q.antes; return q; };
  function resuelve() {
    const id = A.escena(s).b; if (V.plan == null) return; antes = copia(); V.aviso = 'Luchan…'; const b = el.querySelector('[data-al="resuelve"]'); if (b) { b.disabled = true; b.textContent = 'Luchan…'; }
    setTimeout(() => { A.anota(s, id, V.plan, A.resuelve(A.crea(s, id, V.plan))); s.antes = antes; A.guarda(s); pinta(); }, 40);
  }
  function lucha() {
    const id = A.escena(s).b; if (V.plan == null) return; if (!window.UIMando) { V.aviso = 'No se ha podido cargar la batalla.'; return pinta(); }
    antes = copia(); const cfg = A.crea(s, id, V.plan), plan = V.plan; V.luchando = true; pintaCarga(id, plan);
    const vuelve = r => { clearInterval(relojCarga); document.body.classList.remove('alj-batalla'); V.luchando = false; el.hidden = false; el.classList.remove('alj-sale');
      if (!r || !r.estado || !r.estado.resultado || r.estado.t < 1) { V.aviso = 'La batalla no llegó a empezar.'; return pinta(); } A.anota(s, id, plan, r); s.antes = antes; A.guarda(s); pinta(); };
    setTimeout(async () => {
      try { await import('./gfx/asia.js'); } catch (e) { cfg.aspecto = null; }   /* sin sus modelos, el rival sale con los de siempre */
      document.body.classList.add('alj-batalla');
      try { const q = window.UIMando.abrir(cfg, vuelve); if (q && q.catch) q.catch(() => { V.aviso = 'No se ha podido abrir la batalla en 3D. Puedes resolverla sin mirar.'; vuelve(null); }); }
      catch (e) { return vuelve(null); }
      let pc = 4; const t0 = Date.now(); clearInterval(relojCarga);
      relojCarga = setInterval(() => { const m = window.__mn, ya = m && m.lista, i = el.querySelector('.alj-barra i'); pc = ya ? 100 : Math.min(94, pc + (94 - pc) * .04); if (i) i.style.width = pc + '%';
        if (ya || (m && m.cerrado) || Date.now() - t0 > 180000) { clearInterval(relojCarga); if (V.luchando) { el.classList.add('alj-sale'); setTimeout(() => { if (V.luchando) el.hidden = true; }, 500); } } }, 150);
    }, 60);
  }

  /* ---------- trozos ---------- */
  const fondo = (lam, c) => '<div class="alj-fondo ' + (c || '') + '" style="background-image:url(' + BASE + lam + '.webp)"></div><div class="alj-velo"></div>';
  const cara = (q, c) => { const g = A.D.GENTE[q]; return '<span class="alj-cara ' + (c || '') + '"><img src="' + BASE + 'cara-' + q + '.webp" alt=""></span>' + (c === 'solo' ? '' : '<span class="alj-quien"><b>' + esc(g[0]) + '</b><small>' + esc(g[1]) + '</small></span>'); };
  const GRADO = { cierto: 'Bien contado', discutido: 'Las fuentes no coinciden', leyenda: 'Quizá leyenda' };
  const ICO = { mac: 'M12 2v20M9 6h6M8 22h8', comp: 'M5 19l9-9m0 0l5-7-7 5M7 13l4 4M4 20l2-2', asia: 'M4 20h16M6 20V9l6-5 6 5v11M10 20v-6h4v6', cuerpo: 'M12 21C5 15 3 12 3 8.5a4.500 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1C21 12 19 15 12 21z', tes: 'M12 3a9 9 0 1 0 .01 0M12 7v10M9 9.5h4.500a2 2 0 0 1 0 4H9' };
  const ico = k => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (ICO[k] || ICO.mac) + '"/></svg>';
  const NOTA = { mac: 'El ánimo de la tropa. Cuenta en cada batalla. Si se agota, el ejército se va a casa sin él.', comp: 'Los nobles que cabalgan con él. Contentos, cargan mejor. Hartos, conspiran.', asia: 'Cómo lo miran los persas y los demás pueblos vencidos. De ellos depende qué quedará de su reino.', cuerpo: 'Heridas, marchas y fiebres. Si llega al fondo, muere antes de tiempo.', tes: 'Con qué se paga al ejército. Un talento es la paga de un mes para doscientos hombres. Si no llega, la tropa se enfada.' };
  function barra(e) {
    const t = ['mac', 'comp', 'asia', 'cuerpo'].filter(k => k !== 'asia' || e.c >= 2).map(k => '<span class="alj-ind" data-n="' + Math.min(4, Math.floor(s.ind[k] / 20)) + '" tabindex="0" data-nota="' + esc(NOTA[k]) + '">' + ico(k) + '<span><small>' + esc(A.NOM[k]) + '</small><b>' + esc(A.palabra(k, s.ind[k])) + '</b></span></span>').join('') +
      (e.c >= 1 ? '<span class="alj-ind" tabindex="0" data-nota="' + esc(NOTA.tes) + '">' + ico('tes') + '<span><small>Tesoro</small><b>' + mil(s.tes) + ' talentos</b></span></span>' : '');
    return '<header class="alj-cab"><button class="alj-b" data-al="menu" aria-label="Volver a la portada de la campaña">‹</button><div class="alj-cuando"><small>' + esc(A.D.LUGARES[e.l][2]) + '</small><b>' + esc(e.f) + '</b></div><div class="alj-inds">' + t + '</div>' +
      '<nav><button class="alj-b" data-al="panel:mapa">Mapa</button><button class="alj-b" data-al="panel:vida">Su vida</button></nav></header>';
  }
  const cambios = c => c && c.length ? '<ul class="alj-cam">' + c.filter(x => x.v).map(x => '<li class="' + (x.v > 0 ? 'mas' : 'menos') + '">' + (x.k in A.NOM ? '<b>' + esc(x.n) + '</b>, ' + (x.igual ? 'un poco ' + (x.v > 0 ? 'mejor' : 'peor') : (x.v > 0 ? 'a mejor' : 'a peor') + ': ' + esc(x.p.charAt(0).toLowerCase() + x.p.slice(1))) : x.k === 'tes' ? '<b>Tesoro</b> ' + (x.v > 0 ? '+' : '−') + mil(x.v) + ' talentos' : x.k === 'paga' ? '<b>No alcanza para la paga</b>' : '<b>' + esc(x.n) + '</b> ' + (x.v > 0 ? '+' : '−') + mil(x.v) + ' hombres') + '</li>').join('') + '</ul>' : '';
  const paso = e => e.p ? '<aside class="alj-paso"><h3>Lo que se sabe<em class="g-' + e.g + '">' + GRADO[e.g] + '</em></h3><p>' + gl(tx(e.p)) + '</p><cite>' + esc(e.s) + '</cite></aside>' : '';

  /* camino recorrido: los sitios por orden, sin repetir seguidos */
  const RODEO = { 'siwa>gaugamela': ['menfis', 'tiro'], 'danubio>tebas': ['pela'], 'corinto>troya': ['pela'] };
  function camino(h) { const r = []; A.D.ESCENAS.slice(0, h + 1).forEach((e, i) => { if (e.c > 7 || (i < h && e.si && !(e.id in s.dec))) return; const u = r[r.length - 1]; if (u !== e.l) { for (const v of RODEO[u + '>' + e.l] || []) r.push(v); r.push(e.l); } }); return r; }
  function trazo(ls) { if (ls.length < 2) return ''; const p = ls.map(punto); let d = 'M' + p[0].map(Math.round); for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [x, y] = p[i], k = (i % 2 ? .12 : -.10); d += 'Q' + [Math.round((a + x) / 2 + (y - b) * k), Math.round((b + y) / 2 - (x - a) * k), Math.round(x), Math.round(y)].join(' '); } return d; }
  /* rótulos: del último sitio al primero; el que no cabe a la derecha prueba a la izquierda, arriba y abajo, y si no, se queda en punto */
  function rotulos(un, ult) {
    const ya = un.map(l => { const [x, y] = punto(l); return [x - 13, y - 13, x + 13, y + 13]; }), r = {}, choca = c => ya.some(k => c[0] < k[2] && c[2] > k[0] && c[1] < k[3] && c[3] > k[1]);
    for (const l of [ult].concat(un.filter(x => x !== ult).reverse())) {
      const [x, y] = punto(l), w = A.D.LUGARES[l][2].length * 25 + 14, d = l === ult ? 26 : 18;
      const P = [[x + d, y + 13, 'start', [x + d, y - 19, x + d + w, y + 19]], [x - d, y + 13, 'end', [x - d - w, y - 19, x - d, y + 19]], [x, y - d - 6, 'middle', [x - w / 2, y - d - 38, x + w / 2, y - d]], [x, y + d + 32, 'middle', [x - w / 2, y + d, x + w / 2, y + d + 38]]];
      const v = P.find(q => q[3][0] > 4 && q[3][2] < MAPA.W - 4 && !choca(q[3])); if (v) { r[l] = v; ya.push(v[3]); }
    }
    return r;
  }
  function mapaSvg(gr) {
    const h = Math.min(s.i, A.D.ESCENAS.length - 1), ls = camino(h), ult = ls[ls.length - 1], un = [...new Set(ls)], f = gr ? 1 : 2.6, rot = gr ? rotulos(un, ult) : {};
    return '<svg class="alj-ruta" viewBox="0 0 ' + MAPA.W + ' ' + MAPA.H + '" preserveAspectRatio="none"><path class="hecho" style="stroke-width:' + 9 * f + '" d="' + trazo(ls) + '"/>' + un.map(l => { const [x, y] = punto(l), t = rot[l]; return '<g class="' + (l === ult ? 'ahora' : '') + '"><circle cx="' + x + '" cy="' + y + '" r="' + (l === ult ? 20 : 11) * f + '"/>' + (t ? '<text x="' + t[0] + '" y="' + t[1] + '" text-anchor="' + t[2] + '">' + esc(A.D.LUGARES[l][2]) + '</text>' : '') + '</g>'; }).join('') + '</svg>';
  }
  /* ventana del mapa centrada en un sitio: zoom z sobre un hueco de ancho×alto (px CSS) */
  function ventana(l, z, w, hh, cx, libre, ya) { const [x, y] = punto(l), W = w * z, H = W * MAPA.H / MAPA.W, px = x / MAPA.W * W, py = y / MAPA.H * H; let bx = w * (cx || .5), by = hh / 2; if (ya) { const v = by + punto(ya)[1] / MAPA.H * H - py; by += v < hh * .2 ? hh * .2 - v : v > hh * .8 ? hh * .8 - v : 0; const u = bx + punto(ya)[0] / MAPA.W * W - px; bx += u < w * .6 ? w * .6 - u : u > w * .84 ? w * .84 - u : 0; } const ox = Math.max(w - W, Math.min(libre || 0, bx - px)), oy = Math.max(hh - H, Math.min(0, by - py)); return 'width:' + W + 'px;height:' + H + 'px;transform:translate(' + ox + 'px,' + oy + 'px)'; }

  /* ---------- pantallas ---------- */
  function pinta() {
    if (!el || el.hidden) return;
    dichas = new Set(); { const e = !V.portada && s && A.escena(s); if (e) { const n = A.D.GENTE[e.q][0]; for (const g of A.D.GLOSARIO) if (n.includes(g[0])) dichas.add(g[0]); } }
    const h = V.portada ? portada() : s.fase === 'fin' ? final() : s.fase === 'cap' ? capitulo() : s.fase === 'parte' ? parte() : s.fase === 'res' ? resultado() : A.escena(s).b ? consejo() : escena();
    el.innerHTML = h + (V.panel && !V.portada ? panel() : ''); V.aviso = '';
    const p = el.querySelector('.alj-panel [data-foco]') || el.querySelector('.alj-principal'); if (p) p.focus({ preventScroll: true });
  }
  function portada() {
    const hay = s && s.fase !== 'fin', e = s && A.escena(s);
    return fondo('portada', 'lento') + '<button class="alj-b alj-sal" data-al="salir">‹ Menú</button><main class="alj-port"><p class="alj-pre">Una campaña de AQVILA</p><h1>Alejandro Magno</h1><p class="alj-lema">De Pela a la India, y la vuelta. Su vida entera, contada por Ptolomeo, que estuvo allí y no siempre dice la verdad.</p>' +
      (hay ? '<button class="alj-sello alj-principal" data-al="continua">Continuar<small>' + esc(e.f) + ' · ' + esc(e.t) + '</small></button>' : '') +
      '<div class="alj-difs" role="radiogroup" aria-label="Cómo quieres jugar">' + Object.keys(A.DIF).map(k => '<button role="radio" aria-checked="' + (V.dif === k) + '" class="' + (V.dif === k ? 'on' : '') + '" data-al="dif:' + k + '"><b>' + A.DIF[k].n + '</b><small>' + A.DIF[k].d + '</small></button>').join('') + '</div>' +
      '<button class="' + (hay ? 'alj-b alj-otra' : 'alj-sello alj-principal') + '" data-al="nueva">' + (V.seguro ? 'Se borrará la que tienes. ¿Empezar?' : hay ? 'Empezar de nuevo' : 'Empezar') + '</button>' +
      (s && s.fase === 'fin' ? '<button class="alj-b alj-otra" data-al="continua">Repasar tu última vida</button>' : '') +
      '<p class="alj-nota">Nueve capítulos y seis batallas. Tú decides por él; después de cada decisión ves lo que hizo de verdad, y quién lo cuenta.</p></main><p class="alj-cred">Láminas y retratos hechos con modelos de 0 A.D. · Wildfire Games · CC BY-SA 3.0</p>';
  }
  function capitulo() {
    const e = A.escena(s), c = A.D.CAPITULOS[e.c], z = innerWidth >= 1700 && innerHeight >= 900 ? 1.25 : 1, w = innerWidth / z, hh = innerHeight / z, sig = A.D.ESCENAS.filter(x => x.c === e.c && x.c < 8).map(x => x.l), foco = sig[Math.floor(sig.length / 2)] || 'babilonia', cam = camino(Math.min(s.i, A.D.ESCENAS.length - 1)), ult = cam[cam.length - 1];
    return '<div class="alj-mapa alj-mapa-cap"><div class="alj-lienzo" style="' + ventana(foco, w > 820 ? (e.c < 2 ? 3 : 1.9) : 3.4, w, hh, w > 820 ? .7 : .5, w > 820 ? w * .42 : 0, w > 820 && ult) + '"><img src="' + BASE + 'mapa.webp" alt="">' + mapaSvg(1) + '</div></div><div class="alj-velo cap"></div><main class="alj-capi izq"><p class="alj-num">Capítulo ' + ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][e.c] + '</p><h1>' + esc(c.n) + '</h1><p class="alj-anos">' + esc(c.a) + '</p><p class="alj-cx">' + esc(c.x) + '</p><button class="alj-sello alj-principal" data-al="sigue">Seguir</button></main>';
  }
  function mini(e) { return '<button class="alj-mini" data-al="panel:mapa" aria-label="Abrir el mapa del viaje"><span class="alj-lienzo" style="' + ventana(e.l, 3.4, 232, 132) + '"><img src="' + BASE + 'mapa.webp" alt="">' + mapaSvg(0) + '</span><b>' + esc(A.D.LUGARES[e.l][2]) + '</b></button>'; }
  function hoja(e, dentro) { return fondo(e.lam, 'lento') + barra(e) + mini(e) + '<main class="alj-hoja">' + dentro + '</main>'; }
  function escena() {
    const e = A.escena(s), o = A.opciones(s);
    return hoja(e, '<div class="alj-tit">' + cara(e.q) + '</div><h1>' + esc(e.t) + '</h1>' + (s.llegan ? '<p class="alj-llegan">' + esc(s.llegan) + '</p>' : '') + e.x.map(p => '<p class="alj-x">' + gl(tx(p)) + '</p>').join('') +
      (o.length ? '<div class="alj-ops">' + o.map((q, i) => '<button data-al="op:' + q.n + '"><i>' + (i + 1) + '</i><span><b>' + esc(tx(q.t)) + '</b>' + (q.d ? '<small>' + esc(tx(q.d)) + '</small>' : '') + '</span></button>').join('') + '</div>' : paso(e) + '<button class="alj-sello alj-principal" data-al="sigue">Seguir</button>'));
  }
  function resultado() {
    const e = A.escena(s), n = s.dec[e.id], o = e.o && e.o[n], b = e.b && s.bat[e.b], hh = s.res && s.res.h;
    const etq = hh === 1 ? '<span class="alj-igual">Como él</span>' : hh === 2 ? '' : '<span class="alj-otro">Él hizo otra cosa</span>';
    return hoja(e, '<div class="alj-tit chico">' + cara(e.q) + '</div><h1 class="res">' + esc(o ? tx(o.t) : b ? b.gan ? 'Victoria en ' + A.D.BATALLAS[e.b].n : 'Derrota en ' + A.D.BATALLAS[e.b].n : e.t) + '</h1>' + etq +
      (o ? '<p class="alj-x">' + gl(s.res.r) + '</p>' : '') + (o ? cambios(s.res.cam) : '') + paso(e) + '<button class="alj-sello alj-principal" data-al="sigue">Seguir</button>');
  }
  const UNI = { falange: 'Falangitas', jinetes: 'Compañeros y jinetes', tesalios: 'Tesalios', hoplitas: 'Hoplitas', peltastas: 'Ligeros', general: 'Escuadrón real', honderos: 'Honderos', elefantes: 'Elefantes' };
  const fuerza = (f, nom) => '<ul>' + Object.keys(f).map(t => '<li><b>' + mil(f[t]) + '</b> ' + gl((nom && nom[t]) || UNI[t] || t) + '</li>').join('') + '</ul>';
  function consejo() {
    const e = A.escena(s), b = A.D.BATALLAS[e.b], yo = A.mias(s, e.b), sum = f => Object.values(f).reduce((a, x) => a + x, 0), a = sum(yo), c = sum(b.rival), mio = Object.assign({}, b.mio);
    return hoja(e, '<div class="alj-tit chico">' + cara(e.q) + '</div><h1>' + esc(e.t) + '</h1>' + (s.llegan ? '<p class="alj-llegan">' + esc(s.llegan) + '</p>' : '') + e.x.map(p => '<p class="alj-x">' + gl(tx(p)) + '</p>').join('') +
      '<div class="alj-planes">' + b.planes.map((p, i) => '<button data-al="plan:' + i + '" class="' + (V.plan === i ? 'on' : '') + '" aria-pressed="' + (V.plan === i) + '"><b>' + esc(p.t) + '</b><small>' + esc(p.d) + '</small></button>').join('') + '</div>' +
      '<div class="alj-acc"><button class="alj-sello" data-al="lucha"' + (V.plan == null ? ' disabled' : '') + '>Mandar la batalla<small>en 3D, tú das las órdenes</small></button><button class="alj-sec" data-al="resuelve"' + (V.plan == null ? ' disabled' : '') + '>Que la cuente Ptolomeo<small>se resuelve sin mirar</small></button></div>' +
      (V.aviso ? '<p class="alj-aviso" role="status">' + esc(V.aviso) + '</p>' : V.plan == null ? '<p class="alj-aviso">Elige primero un plan.</p>' : '')) +
      '<aside class="alj-fuer"><h2>' + esc(b.yoN) + '</h2>' + fuerza(yo, mio) + '<div class="alj-bal"><i style="width:' + Math.round(100 * a / (a + c)) + '%"></i></div><h2 class="r">' + esc(b.rivalN) + '</h2>' + fuerza(b.rival, b.nom) + '<p>A escala: cada hombre del campo vale por unos cuantos.</p></aside>';
  }
  function pintaCarga(id, plan) {
    const e = A.escena(s), b = A.D.BATALLAS[id];
    el.innerHTML = fondo(e.lam, 'lento') + '<main class="alj-capi"><p class="alj-num">' + esc(b.f) + '</p><h1>' + esc(b.n) + '</h1><p class="alj-cx">' + esc(b.planes[plan].t) + '. ' + esc(b.planes[plan].d) + '</p><div class="alj-barra"><i style="width:4%"></i></div><p class="alj-anos">Formando las filas</p></main>';
  }
  function parte() {
    const e = A.escena(s), b = A.D.BATALLAS[e.b], r = s.bat[e.b], pc = (x, y) => Math.round(100 * x / (y || 1));
    const n = r.dano > .9 ? 'Del Escuadrón real quedan cuatro caballos, y él en uno.' : r.dano > .4 ? 'El Escuadrón real ha pagado su parte.' : 'El Escuadrón real apenas se despeinó.';
    return hoja(e, '<p class="alj-pre">' + esc(b.n) + ' · ' + esc(b.f) + '</p><h1 class="' + (r.gan ? 'gan' : 'per') + '">' + (r.gan ? 'Victoria' : 'Derrota') + '</h1><p class="alj-x">' + (r.gan ? (pc(r.bajas[0], r.ini[0]) < 25 ? 'El campo es nuestro, y barato.' : 'El campo es nuestro, y lo hemos pagado.') : 'Nos hemos ido del campo antes que ellos. Eso es perder, lo cuente quien lo cuente.') + ' ' + n + '</p>' +
      '<table class="alj-tabla"><tr><th></th><th>' + esc(b.yoN) + '</th><th>' + esc(b.rivalN) + '</th></tr><tr><td>En el campo</td><td>' + mil(r.ini[0]) + '</td><td>' + mil(r.ini[1]) + '</td></tr><tr><td>Fuera de combate</td><td>' + mil(r.bajas[0]) + '</td><td>' + mil(r.bajas[1]) + '</td></tr>' + (r.muertos ? '<tr><td>Muertos, a escala real</td><td>' + mil(r.muertos) + '</td><td></td></tr>' : '') + '</table>' +
      '<p class="alj-real"><b>La de verdad.</b> ' + esc(b.real) + '</p><div class="alj-acc">' + (r.gan ? '<button class="alj-sello alj-principal" data-al="sigue">Seguir</button>' + (s.antes ? '<button class="alj-sec" data-al="repite">Volver a lucharla</button>' : '')
        : (s.antes ? '<button class="alj-sello alj-principal" data-al="repite">Volver a intentarlo</button>' : '') + '<button class="alj-sec" data-al="acepta">Aceptar la derrota<small>' + (e.b === 'queronea' ? 'Filipo ganará por su lado' : 'la historia acaba aquí') + '</small></button>') + '</div>');
  }
  function final() {
    const f = A.D.FINALES[s.fin] || A.D.FINALES.historia, q = A.fidelidad(s), b = A.balance(s), g = Object.keys(s.bat).filter(k => s.bat[k].gan).length, t = Object.keys(s.bat).length, casi = q.de ? q.si / q.de : 0;
    return fondo(f.lam, 'lento') + '<button class="alj-b alj-sal" data-al="menu">‹ Portada</button><main class="alj-fin"><p class="alj-pre">' + (f.falso ? 'Esto no pasó' : 'Así acabó') + '</p><h1>' + esc(f.t) + '</h1><p class="alj-x">' + esc(tx(f.x)) + '</p>' + (b.length ? '<ul class="alj-bala">' + b.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') +
      '<p class="alj-cuenta">Decidiste como él en <b>' + q.si + ' de ' + q.de + '</b> ocasiones, ' + (casi > .8 ? 'y ya has visto adónde lleva.' : casi > .5 ? 'y en las otras le llevaste la contraria.' : 'y casi siempre le llevaste la contraria.') + (t ? ' Ganaste ' + g + ' de ' + t + (t === 1 ? ' batalla.' : ' batallas.') : '') + '</p>' +
      '<div class="alj-acc"><button class="alj-sello alj-principal" data-al="nueva">Empezar otra vida</button><button class="alj-sec" data-al="panel:vida">Repasar su vida</button><button class="alj-sec" data-al="salir">Volver al juego</button></div></main>';
  }

  /* ---------- paneles: el mapa grande y «Su vida» (cuerpo, gente, decisiones) ---------- */
  const SITIO = { 'Gránico': [100, 26], 'Tarso': [112, 58], 'Isos': [86, 205], 'Gaza': [66, 92], 'cerca de Maracanda': [112, 268], 'Cirópolis': [89, 74], 'valles del Coaspes y Masaga': [134, 94], 'ciudadela de los malios': [116, 112] };
  function vida() {
    const T = { cuerpo: 'El cuerpo', gente: 'La gente', hechos: 'Lo decidido', tropa: 'El ejército' }; let h = '';
    if (V.tab === 'cuerpo') h = '<div class="alj-cuerpo"><svg viewBox="0 0 200 400" aria-hidden="true"><g class="fig"><ellipse cx="100" cy="38" rx="19" ry="24"/><path d="M90 58h20l3 14 30 8c9 3 12 9 13 18l8 62 6 40-11 3-10-38-13-44-3 40 5 50 4 70-3 62 10 14h-24l-5-14-7-70-10-58-10 58-7 70-5 14H57l10-14-3-62 4-70 5-50-3-40-13 44-10 38-11-3 6-40 8-62c1-9 4-15 13-18l30-8z"/></g>' + s.her.map((x, i) => { const p = SITIO[x.s] || [100, 150]; return '<g class="hr"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="9"/><text x="' + p[0] + '" y="' + (p[1] + 4) + '">' + (i + 1) + '</text></g>'; }).join('') + '</svg><div><p class="alj-est">' + esc(A.palabra('cuerpo', s.ind.cuerpo)) + '</p>' + (s.her.length ? '<ol>' + s.her.map(x => '<li><b>' + esc(x.t) + '</b><small>' + esc(x.s) + '</small></li>').join('') + '</ol>' : '<p>Ni un rasguño, de momento.</p>') + '</div></div>';
    else if (V.tab === 'gente') {
      const m = s.m, ya = new Set(A.D.ESCENAS.slice(0, s.i + 1).filter(e => !e.si || e.id in s.dec).map(e => e.q)), pas = id => id in s.dec || A.D.ESCENAS.findIndex(e => e.id === id) < s.i;
      const suerte = { filipo: pas('egas') && 'Asesinado en Egas, 336', parmenion: m.parmenion === 'muerto' ? 'Muerto por orden del rey, 330' : m.parmenion && 'En Ecbatana, sin hablar', filotas: m.filotas === 'muerto' ? 'Condenado, 330' : m.filotas && 'Expulsado', clito: m.clito === 'muerto' ? 'Muerto en Maracanda, 328' : m.clito === 'lejos' ? 'Lejos, escribiendo insultos' : 0, calistenes: m.calistenes === 'muerto' ? 'Muerto en prisión' : m.calistenes === 'vivo' && 'En Atenas, escribiendo', dario: pas('dario') && 'Asesinado por los suyos, 330', beso: pas('beso') && 'Ejecutado', memnon: pas('gordio') && 'Muerto de enfermedad, 333', hefestion: pas('hefestion') && 'Muerto en Ecbatana, 324', roxana: m.roxana && 'Su mujer', poro: m.poro && 'Rey, y aliado', ceno: pas('malios') && 'Muerto de enfermedad, 326', calano: m.sabios ? 'Ahorcado en Taxila' : m.calano && 'En la columna' };
      h = '<div class="alj-gente">' + Object.keys(A.D.GENTE).filter(k => ya.has(k) && k !== 'soldado').map(k => { const g = A.D.GENTE[k], z = suerte[k], mu = z && /uert|sesin|onden|jecut|horcado/.test(z); return '<figure class="' + (mu ? 'mu' : '') + '">' + cara(k, 'solo') + '<figcaption><b>' + esc(g[0]) + '</b><small>' + esc(z || g[1]) + '</small></figcaption></figure>'; }).join('') + '</div>';
    } else if (V.tab === 'hechos') {
      const L = A.D.ESCENAS.filter(e => e.id in s.dec); h = L.length ? '<table class="alj-dec"><tr><th>Cuándo</th><th>Tú</th><th>Él</th></tr>' + L.map(e => { const os = e.b ? A.D.BATALLAS[e.b].planes : e.o, n = s.dec[e.id], r = os.filter(o => o.h), yo = os[n]; return '<tr class="' + (yo.h ? 'ig' : '') + '"><td><b>' + esc(e.t) + '</b><small>' + esc(e.f) + '</small></td><td>' + esc(tx(yo.t)) + '</td><td>' + (yo.h === 1 ? 'Lo mismo' : r[0] && r[0].h === 2 ? 'No se sabe seguro' : r[0] ? esc(tx(r[0].t)) : '') + '</td></tr>'; }).join('') + '</table>' : '<p>Todavía no has decidido nada.</p>';
    } else h = '<div class="alj-ejer">' + Object.keys(A.CUERPOS).map(k => '<div><span>' + esc(A.CUERPOS[k]) + '</span><i><b style="width:' + Math.min(100, s.ej[k] / 180) + '%"></b></i><em>' + mil(s.ej[k]) + '</em></div>').join('') + '<p>' + (A.escena(s) && A.escena(s).c < 2 ? 'El ejército que cruzará a Asia en 334, según Diodoro (17.17).' : 'Hombres con el rey. Las cifras de partida son de Diodoro (17.17); las siguientes, aproximadas.') + '</p></div>';
    return '<div class="alj-tabs" role="tablist">' + Object.keys(T).map(k => '<button role="tab" aria-selected="' + (V.tab === k) + '" class="' + (V.tab === k ? 'on' : '') + '" data-al="tab:' + k + '">' + T[k] + '</button>').join('') + '</div><div class="alj-pan">' + h + '</div>';
  }
  function panel() {
    const x = '<button class="alj-b alj-x-b" data-al="cierra" data-foco aria-label="Cerrar">×</button>';
    if (V.panel === 'mapa') return '<div class="alj-panel mapa" role="dialog" aria-label="El viaje">' + x + '<div class="alj-mapa"><div class="alj-lienzo todo"><img src="' + BASE + 'mapa.webp" alt="">' + mapaSvg(1) + '</div></div><p class="alj-pmapa">Relieve real. El camino une los sitios de la historia; la ruta exacta entre ellos es aproximada.</p></div>';
    return '<div class="alj-panel" role="dialog" aria-label="Su vida">' + x + vida() + '</div>';
  }

  /* ---------- la entrada en la portada del juego ---------- */
  function entrada() {
    const m = document.getElementById('menu'); if (!m) return;
    const pon = () => { const r = m.querySelector('.pa-home .pa-rej'); if (!r || m.querySelector('.alj-entrada')) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'alj-entrada';
      b.innerHTML = '<span><b>Alejandro Magno</b><small>Su vida entera, de Pela a la India</small></span>'; b.addEventListener('click', e => { e.stopPropagation(); b.disabled = true; abrir().catch(x => console.error(x)).then(() => { b.disabled = false; }); }); r.parentNode.insertBefore(b, r); };
    if (!document.getElementById('alj-ent-css')) { const c = document.createElement('style'); c.id = 'alj-ent-css'; c.textContent = '#menu .alj-entrada{position:relative;display:flex;align-items:flex-end;width:100%;min-height:92px;padding:12px 16px;border:0;border-radius:14px;overflow:hidden;cursor:pointer;text-align:left;color:#fff4dc;background:linear-gradient(90deg,#120b06,#120b06 39%,rgba(18,11,6,0) 66%),url(' + new URL(BASE + 'portada.webp', document.baseURI).href + ') 100% 40%/62% auto no-repeat,#1a110a;box-shadow:inset 0 0 0 1.5px rgba(226,182,90,.75)}#menu .alj-entrada:hover{filter:brightness(1.15)}#menu .alj-entrada:focus-visible{outline:2px solid #f6dc9a;outline-offset:2px}#menu .alj-entrada b{display:block;font:700 19px/1.15 Cinzel,Georgia,serif;letter-spacing:.03em}#menu .alj-entrada small{display:block;margin-top:3px;font:14px/1.3 Georgia,serif;opacity:.88}@media (max-height:520px){#menu .alj-entrada{min-height:58px;padding:8px 12px}}'; document.head.appendChild(c); }
    new MutationObserver(pon).observe(m, { childList: true, subtree: true }); pon();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', entrada); else entrada();
  window.addEventListener('resize', () => { if (el && !el.hidden && s && !V.portada && s.fase === 'cap') pinta(); });
  window.UIAlejandro = { abrir, cerrar, pinta, V, get estado() { return s; }, set estado(x) { s = x; }, get A() { return A; } };
})();
