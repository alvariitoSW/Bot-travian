/* AQVILA — PL3 Politeia: la ciudad de pie (390x844). Una sola pantalla, sin menús: la polis pintada en vertical, siete medallones de lugar,
   un pergamino con lo que se puede hacer allí y «Pasar» siempre abajo. Solo usa la API de js/politeia.js (nueva, acciones, jugar, pasar, resumen).
   Provisional: solo hay Atenas (594 a.C.). Guardado en localStorage['aqvila-politeia-v1'] = P. Ver gobierno/specs/PL3.md.
   PL5 (30/11, usuario: «menos texto y más imagen», «versión más artística griega»): los dibujos son de js/politeia-arte.js (cerámica de
   figuras negras y rojas). Cada lugar abre con su friso, las acciones son teselas con icono, los jueces van dibujados y la vasija
   cuenta el año por estaciones; tocar una escena dice su frase. */
(function (root) {
  'use strict';
  const GUARDA = 'aqvila-politeia-v1', VASIJAS = 'aqvila-politeia-vasijas-v1', RUTA = 'assets/politeia/';
  const MUNDO = { w: 390, h: 693 };   // PL6: la ciudad es una vista pintada 9:16 que cabe entera, sin deslizar
  // Lugares: posición del medallón en la ciudad (px del dibujo), nombre y qué se hace allí
  const LUGARES = [
    { id: 'santuario', n: 'Santuario', x: 235, y: 196, que: 'Ofrendas, oráculo y regalos.' },
    { id: 'asamblea', n: 'Asamblea', x: 322, y: 290, que: 'El pueblo vota en la colina.' },
    { id: 'consejo', n: 'Consejo', x: 62, y: 388, que: 'Aquí se elige qué se vota.' },
    { id: 'tribunal', n: 'Tribunal', x: 165, y: 296, que: 'Aquí se rinden cuentas.' },
    { id: 'agora', n: 'Ágora', x: 178, y: 428, que: 'Se murmura y se espía.' },
    { id: 'casa', n: 'Tu casa', x: 322, y: 452, que: 'Tu mesa gana amigos.' },
    { id: 'puerto', n: 'Puerto', x: 292, y: 578, que: 'Barcos, huéspedes y bodas.' }
  ];
  // Dónde se dibuja cada hito en la ciudad (px del dibujo, centro)
  const HITO_POS = { deudas: [62, 262], esclavitud: [335, 372], salamina: [56, 640], aceite: [200, 650], pozos: [250, 520], censo: [70, 482], apelacion: [248, 362], entierros: [336, 540] };
  // PL6: vida encima de cada escena pintada (posiciones en % de la imagen): humo, fuego que late, brillo del agua, aves y polvo en la luz
  const VIDA = {
    ciudad: [['agua', 0, 70, 100, 30], ['aves', 0, 10, 0], ['aves', 0, 22, 14], ['humo', 46, 52, .6], ['humo', 78, 60, .5]], consejo: [['lechuza', 48.8, 58.4, 6.5], ['fuego', 50.3, 62, .8], ['humo', 50.5, 59, .7], ['polvo', 47, 38]],
    asamblea: [['aves', 0, 8, 0], ['aves', 0, 16, 9], ['agua', 48, 32, 52, 20]],
    tribunal: [['polvo', 52, 44], ['polvo', 30, 56], ['tela', 74, 21, 16, 22]], agora: [['aves', 0, 6, 2], ['agua', 60, 31, 40, 13]], puerto: [['agua', 12, 41, 70, 17], ['aves', 0, 9, 0], ['aves', 0, 20, 11]],
    santuario: [['fuego', 82.6, 47.5, 1], ['fuego', 4.7, 55.6, .8], ['fuego', 36, 60.5, .5], ['fuego', 47.5, 57, .4], ['humo', 82.6, 45, .7], ['aves', 0, 7, 3]],
    casa: [['fuego', 19.3, 78.6, .8], ['humo', 19.3, 76, .7], ['fuego', 94, 40, .9], ['fuego', 81.6, 49.6, .8]]
  };
  const ESTACION_INICIO = ['consejo', 'casa', 'asamblea', 'tribunal'];
  const ESTACION_NOMBRE = ['Primavera', 'Verano', 'Otoño', 'Invierno'];
  const ACTO = ['La agenda', 'Las intrigas', 'El debate', 'Las cuentas'];
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Emblemas de los medallones (trazos sencillos 24x24)
  const EMBLEMA = {
    consejo: 'M3 9l9-5 9 5zM5 11h14M6 12v7M10 12v7M14 12v7M18 12v7M3 20h18',
    casa: 'M3 12l9-8 9 8M6 11v9h12v-9M10 20v-5h4v5',
    agora: 'M3 8h18M5 8v12M12 8v12M19 8v12M3 20h18',
    asamblea: 'M3 19h18M5 19a7 7 0 0 1 14 0M8 19a4 4 0 0 1 8 0',
    tribunal: 'M12 4v16M6 20h12M4 8h16M4 8l-2 6a3 3 0 0 0 4 0zM20 8l-2 6a3 3 0 0 0 4 0z',
    santuario: 'M12 3c3 4 4 6 0 10-4-4-3-6 0-10zM7 20h10M9 14l-2 6M15 14l2 6',
    puerto: 'M12 3a2 2 0 1 0 0 4a2 2 0 0 0 0-4zM12 7v13M8 10h8M5 15c0 3 3 5 7 5s7-2 7-5M3 14l2 1M21 14l-2 1'
  };
  const emblema = id => '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + EMBLEMA[id] + '"/></svg>';

  let UI = null;   // estado de la pantalla abierta
  const ARTE = () => root.POLITEIA_ARTE;
  // Nombre corto de cada acción para su tesela (el nombre entero va en aria-label y en la cabecera al elegir objetivo)
  const CORTO = { hablar: 'Hablar', favor: 'Pedir favor', pagar: 'Pagar apoyo', banquete: 'Banquete', rumor: 'Rumor', espiar: 'Espiar', enviado: 'Enviado', ofrenda: 'Ofrenda', oraculo: 'Oráculo', inclinar: 'Regalo',
    huesped: 'Huésped', boda: 'Boda', discurso: 'Discurso', orador: 'Orador', convencer: 'Convencer', comprar: 'Comprar votos', negar: 'Negar', pagar_jueces: 'Pagar jueces', contraatacar: 'Contraatacar', testigo: 'Testigo',
    dar_cuentas: 'Dar cuentas', ceder_cargo: 'Ceder cargo', ostracismo: 'Ostracismo', preguntar: 'Preguntar', verdad: 'Verdad', callar: 'Callar', mentir: 'Mentir' };

  // ---------- Traducción a frases llanas ----------
  const REG = () => root.POLITEIA, DAT = () => root.POLITEIA.DATOS;
  const asuntoDe = (P, id) => DAT().polis[P.polis].asuntos.find(a => a.id === id);
  const casaTxt = (P, id) => id === 'tuya' ? 'tu casa' : 'la casa del ' + P.casas[id].nombre;
  const Mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
  function frasePregunta(P, obj, de) {   // «sin nada concreto», «por su grieta…», «por «secreto»»
    if (obj === 'aire') return 'sin nada concreto';
    if (obj === 'grieta') return 'por ' + P.casas[de].grieta;
    const s = P.secretos.find(x => x.id === String(obj).slice(4)); return 'por «' + (s ? s.t : '…') + '»';
  }
  function fraseObjetivo(P, accion, obj) {
    obj = String(obj);
    if (obj.indexOf('>') > 0) { const p = obj.split('>'); const a = asuntoDe(P, p[1]); return 'Pedir a ' + casaTxt(P, p[0]) + ' su apoyo en «' + (a ? a.nombre : p[1]) + '»'; }
    if (/:[+-]$/.test(obj)) { const a = asuntoDe(P, obj.slice(0, -2)); return '«' + (a ? a.nombre : obj) + '» — ' + (obj.slice(-1) === '+' ? 'a favor' : 'en contra'); }
    if (DAT().VECINAS[obj]) return DAT().VECINAS[obj].frase;
    if (accion === 'boda' && P.casas[obj]) return 'Una boda con ' + casaTxt(P, obj);
    if (obj === 'aire') return 'Una pregunta al aire (sin prueba)';
    const rival = P.duelo ? P.duelo.rival : (P.juicio ? P.juicio.acusador : null);
    if (obj === 'grieta') return 'Su grieta: ' + (rival ? P.casas[rival].grieta : 'un punto débil');
    if (obj.indexOf('sec:') === 0) { const s = P.secretos.find(x => x.id === obj.slice(4)); return 'Su secreto: «' + (s ? s.t : '…') + '»'; }
    const a = asuntoDe(P, obj); if (a) return '«' + a.nombre + '»';
    if (P.casas[obj]) return Mayus(casaTxt(P, obj));
    const pe = P.personas.find(x => x.id === obj);
    if (pe) return pe.nombre + (pe.labia >= 2 ? ', de buena lengua' : pe.labia === 1 ? ', de voz cansada' : '');
    return obj;
  }
  function fraseCoste(c) {
    const t = []; c = c || {};
    if (c.plata) t.push(c.plata + ' plata'); if (c.fama) t.push(c.fama + ' fama'); if (c.favor) t.push(c.favor + ' favor');
    if (c.pasos) t.push(c.pasos + (c.pasos === 1 ? ' paso' : ' pasos'));
    return t.join(' · ') || 'sin coste';
  }
  const VERBO_T = { verdad: 'dijiste la verdad', callar: 'callaste', mentir: 'mentiste' };
  const VERBO_R = { verdad: 'dijo la verdad', callar: 'calló', mentir: 'mintió' };
  function fraseLog(P, e) {
    const D = P.duelo, r = D ? D.rival : null;
    if (e.q === 'tuya') return 'Preguntaste a ' + casaTxt(P, r) + ' ' + frasePregunta(P, e.obj, r) + ': ' + VERBO_R[e.resp] + '.';
    return Mayus(casaTxt(P, r)) + ' te preguntó ' + frasePregunta(P, e.obj, 'tuya') + ': ' + VERBO_T[e.resp] + '.';
  }
  const lugarId = a => norm(a.lugar);

  // ---------- Guardado ----------
  function guarda() { try { root.localStorage.setItem(GUARDA, JSON.stringify(UI.P)); } catch (e) { /* se juega igual */ } }
  function carga(polis) {
    try { const s = root.localStorage.getItem(GUARDA); if (!s) return null; const P = JSON.parse(s); if (P && P.v && !P.fin && P.polis === polis && P.casas && P.agenda) return REG().migra(P); } catch (e) { /* nada */ }
    return null;
  }

  // Vasijas de años pasados (provisional): máx. 10, cada una con sus escenas y hitos
  function leeVasijas() { try { const l = JSON.parse(root.localStorage.getItem(VASIJAS) || '[]'); return Array.isArray(l) ? l.filter(v => v && Array.isArray(v.escenas)) : []; } catch (e) { return []; } }
  function guardaVasija(P) {
    try { const l = leeVasijas(); l.push({ anio: P.anio, n: l.length ? (l[l.length - 1].n || 0) + 1 : 1, resultado: P.fin ? P.fin.resultado : '', escenas: REG().escenas(P), hitos: REG().hitos(P) }); while (l.length > 10) l.shift();
      root.localStorage.setItem(VASIJAS, JSON.stringify(l)); } catch (e) { /* se juega igual */ }
  }

  // ---------- Pantalla ----------
  function medallones() {
    return LUGARES.map(l => '<button type="button" class="pt-medallon" data-lugar="' + l.id + '" style="left:' + (l.x / MUNDO.w * 100).toFixed(2) + '%;top:' + (l.y / MUNDO.h * 100).toFixed(2) + '%" aria-label="' + l.n + '">'
      + '<span class="pt-med-disco">' + emblema(l.id) + '<i class="pt-med-n"></i></span><span class="pt-med-nombre">' + l.n + '</span></button>').join('');
  }
  // PL6: capas de vida baratas (solo transform y opacity) encima de las escenas pintadas
  function vida(id) {
    return '<div class="pt-vida" aria-hidden="true">' + (VIDA[id] || []).map(v => {
      const t = v[0], st = 'left:' + v[1] + '%;top:' + v[2] + '%;';
      if (t === 'lechuza') return UI && UI.polis === 'atenas' ? '<i class="pt-v-emb" style="' + st + 'width:' + v[3] + '%"><svg viewBox="-12 -30 24 32" width="100%" aria-hidden="true"><path d="M-9 -2q-4 -12 0 -24l3 -3l6 3l6 -3l3 3q4 12 0 24q-9 5 -18 0z" fill="none" stroke="#e8cf8a" stroke-width="1.8"/><circle cx="-4.4" cy="-20" r="3.4" fill="none" stroke="#e8cf8a" stroke-width="1.6"/><circle cx="4.4" cy="-20" r="3.4" fill="none" stroke="#e8cf8a" stroke-width="1.6"/><circle cx="-4.4" cy="-20" r="1" fill="#e8cf8a"/><circle cx="4.4" cy="-20" r="1" fill="#e8cf8a"/><path d="M0 -17l-1.6 3h3.2z" fill="#e8cf8a"/></svg></i>' : '';   // 3A: la lechuza, solo en Atenas
      if (t === 'tela') return '<i class="pt-v-tela" style="' + st + 'width:' + v[3] + '%;height:' + v[4] + '%"></i>';
      if (t === 'humo') return [0, 1, 2].map(k => '<i class="pt-v-humo" style="' + st + '--s:' + (v[3] || 1) + ';animation-delay:' + (-k * 2.3) + 's"></i>').join('');
      if (t === 'fuego') return '<i class="pt-v-fuego" style="' + st + '--s:' + (v[3] || 1) + '"></i>';
      if (t === 'agua') return '<i class="pt-v-agua" style="' + st + 'width:' + v[3] + '%;height:' + v[4] + '%"></i>';
      if (t === 'aves') return [0, 1, 2].map(k => '<i class="pt-v-ave" style="top:' + (v[2] + k * 2.2) + '%;animation-delay:' + (-k * 1.7 - (v[3] || 0)) + 's"></i>').join('');
      if (t === 'polvo') return [0, 1, 2, 3, 4].map(k => '<i class="pt-v-polvo" style="left:' + (v[1] + (k * 37 % 23) - 11) + '%;top:' + (v[2] + (k * 53 % 17) - 8) + '%;animation-delay:' + (-k * 1.9) + 's"></i>').join('');
      return '';
    }).join('') + '<i class="pt-v-luz"></i></div>';
  }
  function construye() {
    const d = root.document, el = d.createElement('div'); el.id = 'pt-raiz'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'La política de la polis');
    el.innerHTML = ARTE().DEFS + '<div id="pt-cifras"><div id="pt-cifras-txt"></div><button type="button" id="pt-vasija">' + ARTE().vasijaMini(20) + '<span>Vasija</span></button><button type="button" id="pt-salir">Salir</button></div>'
      + '<div id="pt-escena"><div id="pt-scroll"><div id="pt-mundo"><img id="pt-fondo" src="' + RUTA + 'escena-ciudad.webp" alt="La ciudad" width="' + MUNDO.w + '" height="' + MUNDO.h + '" draggable="false">'
      + vida('ciudad') + '<div id="pt-hitos"></div>'
      + medallones() + '</div><div id="pt-mar"></div></div>'
      + '<div id="pt-lugar-esc" hidden></div><div id="pt-cinta" hidden></div><div id="pt-pergamino" hidden></div><div id="pt-vas" hidden></div><div id="pt-fin" hidden></div></div>'
      + '<button type="button" id="pt-pasar"></button>';
    return el;
  }

  function pintaCifras() {
    const P = UI.P, t = P.casas.tuya, e = Math.min(P.estacion, 3), A = ARTE();
        const chip = (id, n, pal) => '<span class="pt-chip" aria-label="' + pal + ' ' + n + '">' + A.mini(id, 17) + '<b>' + n + '</b><small>' + pal + '</small></span>';
    UI.el.setAttribute('data-est', String(e));   // PL6: la luz de las escenas cambia con la estación
    UI.q('#pt-cifras-txt').innerHTML = '<b>Atenas · ' + (-P.anio) + ' a.C.</b> · ' + ESTACION_NOMBRE[e]
      + '<div class="pt-chips">' + chip('pasos', P.pasos, 'pasos') + chip('plata', t.plata, 'plata') + chip('fama', t.fama, 'fama') + '<span class="pt-chip pt-disc' + (P.discordia >= 4 ? ' alta' : '') + '" title="Discordia ' + P.discordia + ' de 6" aria-label="discordia ' + P.discordia + ' de 6">' + A.mini('discordia', 17) + '<b>' + P.discordia + '/6</b></span></div>';
  }
  // Hitos: lo aprobado este año y lo guardado de otros años, dibujado en su sitio con una cinta con su nombre
  function pintaHitos() {
    const P = UI.P, vistos = {}, l = [];
    for (const h of REG().hitos(P)) { vistos[h.id] = 1; l.push(Object.assign({ viejo: false }, h)); }
    for (const v of leeVasijas()) for (const h of (v.hitos || [])) if (!vistos[h.id]) { vistos[h.id] = 1; l.push(Object.assign({ viejo: true }, h)); }
    UI.hitos = l;
    UI.q('#pt-hitos').innerHTML = l.filter(h => HITO_POS[h.id]).map(h => '<button type="button" class="pt-hito' + (h.viejo ? ' viejo' : '') + '" data-hito="' + h.id + '" style="left:' + (HITO_POS[h.id][0] / MUNDO.w * 100).toFixed(2) + '%;top:' + (HITO_POS[h.id][1] / MUNDO.h * 100).toFixed(2) + '%" aria-label="' + esc(h.cinta) + '">'
      + '<img src="' + RUTA + 'hito-' + h.id + '.svg" alt="" width="52" height="52" draggable="false"><span class="pt-hito-cinta">' + esc(h.cinta) + '</span></button>').join('');
  }
  function accionesPorLugar() {
    const m = {}; for (const l of LUGARES) m[l.id] = [];
    for (const a of REG().acciones(UI.P)) { const k = lugarId(a); (m[k] || (m[k] = [])).push(a); }
    return m;
  }
  function pintaMedallones() {
    const m = accionesPorLugar(); UI.acc = m;
    for (const l of LUGARES) {
      const b = UI.q('.pt-medallon[data-lugar="' + l.id + '"]'), n = m[l.id].length;
      b.classList.toggle('hay', n > 0); b.classList.toggle('activo', UI.lugar === l.id);
      b.querySelector('.pt-med-n').textContent = n ? String(n) : '';
    }
  }
  function pintaPasar() {
    const P = UI.P, b = UI.q('#pt-pasar');
    b.hidden = !!P.fin; if (P.fin) return;
    const e = Math.min(P.estacion, 3);
    b.textContent = P.duelo ? 'Pasar (callar y seguir)' : 'Pasar · ' + ESTACION_NOMBRE[e] + ' (' + P.pasos + (P.pasos === 1 ? ' paso)' : ' pasos)');
  }

  // ---------- Cámara ----------
  function enfoca(id, zoom) {   // PL6: sin zoom; el lugar abre su escena a pantalla completa. En pantallas bajas, lleva la vista a su medallón.
    const l = LUGARES.find(x => x.id === id), sc = UI.q('#pt-scroll'); if (!l) return;
    const hc = sc.clientHeight || 600; sc.scrollTop = Math.max(0, Math.min(MUNDO.h - hc, l.y - hc * 0.5));
  }
  function alejaCamara() {}

  // ---------- Pergamino ----------
  function abrirLugar(id) { UI.lugar = id; UI.paso = null; UI.hito = null; UI.msg = UI.msg && UI.msgLugar === id ? UI.msg : ''; enfoca(id, true); pintaPergamino(); pintaMedallones(); }
  function cerrarLugar() { if (UI.P.duelo) { UI.msg = ''; } UI.lugar = null; UI.paso = null; UI.hito = null; alejaCamara(); pintaPergamino(); pintaMedallones(); }
  // PL4c: tocar un hito abre su explicación en el pergamino de abajo (opaco, letra oscura) y sube la ciudad para que el hito
  // y los medallones de alrededor queden a la vista; antes salía en una cinta arriba que tapaba «Consejo».
  function abrirHito(id) {
    const h = (UI.hitos || []).find(x => x.id === id), pos = HITO_POS[id]; if (!h || !pos) return;
    UI.lugar = null; UI.paso = null; UI.hito = id; alejaCamara();
    const sc = UI.q('#pt-scroll'), hc = sc.clientHeight || 600; sc.scrollTop = Math.max(0, pos[1] - hc * 0.22);
    pintaPergamino(); pintaMedallones();
  }
  function cabecera(titulo, extra, emb) { return '<div class="pt-perg-cab">' + (emb ? '<span class="pt-perg-emb">' + emblema(emb) + '</span>' : '') + '<b class="pt-perg-titulo">' + esc(titulo) + '</b>' + (extra || '') + '<button type="button" class="pt-cerrar" data-x="cerrar">Cerrar</button></div>'; }
  // Coste en iconos: «30 [plata] 1 [fama] [huella]». El paso va solo con su huella.
  function chipsCoste(c) {
    c = c || {}; const A = ARTE(), N = A.COL.negro, t = [];
    if (c.plata) t.push('<span class="pt-cz">' + c.plata + A.mini('plata', 15, N) + '</span>'); if (c.fama) t.push('<span class="pt-cz">' + c.fama + A.mini('fama', 15, N) + '</span>'); if (c.favor) t.push('<span class="pt-cz">' + c.favor + A.mini('favor', 15, N) + '</span>');
    if (c.pasos) t.push('<span class="pt-cz">' + A.mini('pasos', 15, N) + '</span>');
    return t.join('');
  }
  function botonAccion(a) {
    return '<button type="button" class="pt-accion" data-id="' + a.id + '" aria-label="' + esc(a.nombre + ' · ' + fraseCoste(a.coste)) + '">' + ARTE().icono(a.id, 54) + '<span class="pt-a-n">' + esc(CORTO[a.id] || a.nombre) + '</span><span class="pt-a-c">' + chipsCoste(a.coste) + '</span></button>';
  }
  // Dibujo que acompaña a cada objetivo: el escudo de la casa, el hito del asunto, la nave de la polis vecina…
  function iconoObjetivo(P, accion, obj) {
    const A = ARTE(); obj = String(obj);
    const hito = id => '<img class="pt-o-hito" src="' + RUTA + 'hito-' + id + '.svg" alt="" width="34" height="34">';
    if (obj.indexOf('>') > 0) return A.casa(obj.split('>')[0], 36);
    if (/:[+-]$/.test(obj)) return (asuntoDe(P, obj.slice(0, -2)) ? hito(obj.slice(0, -2)) : '') + A.piedras(1, obj.slice(-1) === '+');
    if (DAT().VECINAS[obj]) return A.icono(A.ICONOS.includes(obj) ? obj : 'huesped', 36);
    if (obj === 'aire') return A.icono('rumor', 36);
    if (obj === 'grieta' || obj.indexOf('sec:') === 0) return A.icono('espiar', 36);
    if (asuntoDe(P, obj)) return hito(obj);
    if (P.casas[obj]) return A.casa(obj, 36);
    return A.icono('orador', 36);
  }
  const RESP_T = { verdad: 'verdad', callar: 'calló', mentir: 'mintió' }, RESP_YO = { verdad: 'verdad', callar: 'callaste', mentir: 'mentiste' };
  function htmlDuelo() {
    const P = UI.P, D = P.duelo, A = ARTE(), As = asuntoDe(P, D.id), si = D.lado === 'si';
    const lado = (id, n, claro, pie) => '<div class="pt-d-lado">' + A.casa(id, 50) + '<span class="pt-d-pie">' + pie + '</span><span class="pt-d-piedras" aria-label="' + (n > 0 ? 'gana ' : n < 0 ? 'pierde ' : '') + Math.abs(n) + (Math.abs(n) === 1 ? ' piedra' : ' piedras') + '">' + A.piedras(1, claro) + '<small>' + (n > 0 ? 'gana' : n < 0 ? 'pierde' : '') + '</small><b>' + Math.abs(n) + '</b><small>' + (Math.abs(n) === 1 ? 'piedra' : 'piedras') + '</small></span></div>';   // PL6: «pierde 1 piedra», no «−1 piedras»
    let h = cabecera('El debate');
    h += '<p class="pt-lema">«' + esc(As.nombre) + '»</p>';
    h += '<div class="pt-duelo">' + lado('tuya', D.mov.tuya, si, 'Tú · ' + (si ? 'sí' : 'no'))
      + '<svg class="pt-d-escena" viewBox="0 0 72 60" width="108" height="90" role="img" aria-label="Defiendes el «' + (si ? 'sí' : 'no') + '». Te responde ' + esc(casaTxt(P, D.rival)) + '.">' + A.escena('debate') + '</svg>'
      + lado(D.rival, D.mov.rival, !si, esc(P.casas[D.rival].nombre) + ' · ' + (si ? 'no' : 'sí')) + '</div>';
    if (D.log.length) h += '<ul class="pt-log pt-turnos">' + D.log.map(e => { const mia = e.q === 'tuya';
      return '<li aria-label="' + esc(fraseLog(P, e)) + '" title="' + esc(fraseLog(P, e)) + '">' + A.casa(mia ? 'tuya' : D.rival, 30) + '<i aria-hidden="true">' + (mia ? 'preguntas a' : 'te pregunta') + '</i>' + A.casa(mia ? D.rival : 'tuya', 30) + A.icono(e.resp, 34) + '<b>' + (mia ? RESP_T[e.resp] : RESP_YO[e.resp]) + '</b></li>'; }).join('') + '</ul>';
    if (D.pend) h += '<p class="pt-pend">' + A.casa(D.rival, 30) + '<span>' + (D.pend.obj === 'aire' ? 'Te pregunta sin pruebas.' : esc('Te pregunta ' + frasePregunta(P, D.pend.obj, 'tuya') + '.')) + ' ¿Qué respondes?</span></p>';
    else if (D.fase === 'tuya') h += '<p class="pt-pend"><span>' + (2 - D.q === 1 ? 'Te queda 1 pregunta.' : 'Te quedan 2 preguntas.') + '</span></p>';
    return h;
  }
  // Dos cargos con el mismo texto se dicen una vez, con «×2» (PL4b).
  function cuenta(l) { const o = []; for (const t of l) { const u = o.find(x => x.t === t); if (u) u.n++; else o.push({ t, n: 1 }); } return o.map(u => u.n > 1 ? u.t + ' ×' + u.n : u.t); }
  function htmlJuicio() {
    const P = UI.P, J = P.juicio, A = ARTE(); if (!J) return '';
    const cargos = cuenta(J.cargos.map(i => { const s = P.secretos.find(x => x.id === i); return '«' + (s ? s.t : '…') + '»'; })).join(', ');
    const mira = j => j.inc > 0 ? 'bien' : j.inc < 0 ? 'mal' : 'regular';
    return '<p class="pt-linea pt-cargo">' + A.casa(J.acusador, 38) + '<span>' + esc(Mayus(casaTxt(P, J.acusador))) + ' te acusa de ' + esc(cargos) + '.</span></p>'
      + '<ul class="pt-jueces" aria-label="Los cinco jueces">' + J.jueces.map(j => '<li class="' + (j.inc > 0 ? 'amigo' : j.inc < 0 ? 'hostil' : '') + '" aria-label="' + esc(j.nombre) + ' te mira ' + mira(j) + '">' + A.juez(j.inc, 58) + '<b>' + esc(j.nombre) + '</b><span>' + mira(j) + '</span></li>').join('') + '</ul>'
      + (P.huesped ? '<p class="pt-estado">' + A.icono('testigo', 30) + '<span>Tu huésped de ' + esc(DAT().VECINAS[P.huesped.polis].nombre) + (P.testigo ? ' ya habló por ti.' : ' puede ser tu testigo.') + '</span></p>' : '');
  }
  function htmlSantuario() {
    const P = UI.P; return P.oraculo ? '<blockquote class="pt-oraculo">' + ARTE().icono('oraculo', 44) + '<span>' + (/«/.test(P.oraculo.frase) ? esc(P.oraculo.frase.replace(/^Dice: /, '')) : '«' + esc(P.oraculo.frase) + '»') + '<small>' + (P.oraculo.pista ? 'Habla de ' + casaTxt(P, P.oraculo.casa) + '.' : 'El oráculo, este año: sin pista.') + '</small></span></blockquote>' : '';
  }
  function htmlPuerto() {
    const P = UI.P, A = ARTE(), t = [];
    if (P.huesped) t.push('<p class="pt-estado">' + A.icono('huesped', 30) + '<span>Tu huésped viene de ' + esc(DAT().VECINAS[P.huesped.polis].nombre) + '.</span></p>');
    if (P.boda) t.push('<p class="pt-estado">' + A.casa(P.boda.casa, 30) + '<span>Boda concertada con ' + esc(casaTxt(P, P.boda.casa)) + '.</span></p>');
    return t.join('');
  }
  // La vasija: un ánfora de figuras negras con una banda por estación y una escena por cada cosa que pasó (js/politeia-arte.js).
  // PL5: ya no hay una tarjeta de texto por escena. Se toca una escena (o las flechas) y debajo sale su frase, una sola.
  function htmlBloqueVasija(clave) {
    const B = UI.vb[clave], A = ARTE(), E = B.E, n = E.length; if (!n) return '';
    const k = Math.max(0, Math.min(n - 1, B.sel)), x = E[k], e = Math.min(x.estacion, 3);
    return A.vasija(E, k, { rotulos: E.map(y => ESTACION_NOMBRE[Math.min(y.estacion, 3)] + ': ' + A.rotuloEscena(y)) })
      + '<div class="pt-leyenda"><button type="button" class="pt-flecha" data-esc-paso="-1" aria-label="Escena anterior"' + (k <= 0 ? ' disabled' : '') + '>‹</button>'
      + '<div class="pt-ley-txt"><b class="pt-est-n">' + ESTACION_NOMBRE[e] + ' · ' + esc(A.rotuloEscena(x)) + '</b><p class="pt-banda ' + esc(x.tipo) + '">' + esc(x.texto) + '</p><small>' + (k + 1) + ' de ' + n + '</small></div>'
      + '<button type="button" class="pt-flecha" data-esc-paso="1" aria-label="Escena siguiente"' + (k >= n - 1 ? ' disabled' : '') + '>›</button></div>';
  }
  function htmlVasija(titulo, v, clave) {
    const E = v ? v.escenas : REG().escenas(UI.P), H = v ? (v.hitos || []) : REG().hitos(UI.P);
    const ant = UI.vb[clave]; UI.vb[clave] = { E, sel: ant && ant.E.length === E.length && ant.id === (v ? v.n : 0) ? ant.sel : 0, id: v ? v.n : 0 };
    return (titulo ? '<b class="pt-perg-titulo pt-vasija-tit">' + esc(titulo) + '</b>' : '') + '<div class="pt-vasija-caja" data-vb="' + clave + '">' + htmlBloqueVasija(clave) + '</div>'
      + (H.length ? '<div class="pt-dejo" aria-label="Lo que deja en la ciudad">' + H.map(h => '<span><img src="' + RUTA + 'hito-' + h.id + '.svg" alt="" width="30" height="30">' + esc(h.cinta) + '</span>').join('') + '</div>' : '');
  }
  // Fila pequeña de vasijas pasadas. «menos» quita las últimas (en el final, la del año que acaba de guardarse).
  function htmlVasijasPasadas(menos) {
    const l = leeVasijas(), k = l.length - (menos || 0); if (k <= 0) return '';
    return '<b class="pt-sub">Vasijas de otros años</b><div class="pt-fila-vasijas">' + l.slice(0, k).map((v, i) => '<button type="button" class="pt-mini' + (UI.vasPas === i ? ' sel' : '') + '" data-pas="' + i + '" aria-label="Vasija del año ' + (v.n || i + 1) + '">' + ARTE().vasijaMini(30) + '<span>Año ' + (v.n || i + 1) + '</span></button>').join('') + '</div>';
  }
  function pintaVasija() {
    const el = UI.q('#pt-vas'); if (!UI.vasOn) { el.hidden = true; return; }
    const pas = UI.vasPas != null ? leeVasijas()[UI.vasPas] : null;
    el.innerHTML = '<div class="pt-fin-caja"><div class="pt-perg-cab">' + '<b class="pt-perg-titulo">' + (pas ? 'La vasija del año ' + (pas.n || UI.vasPas + 1) : 'La vasija de este año') + '</b><button type="button" class="pt-cerrar" data-x="cerrar-vasija">Cerrar</button></div>'
      + htmlVasija('', pas, 'vas') + htmlVasijasPasadas() + '</div>';
    el.hidden = false; el.scrollTop = 0;
  }
  // PL6: la escena pintada del lugar abierto, a pantalla completa detrás del panel
  function pintaEscena(id) {
    const e = UI.q('#pt-lugar-esc'); if (!e) return;
    if (!id) { e.hidden = true; e.removeAttribute('data-lugar'); return; }
    if (e.getAttribute('data-lugar') !== id) { const l = LUGARES.find(x => x.id === id);
      e.setAttribute('data-lugar', id); e.innerHTML = '<div class="pt-esc-caja"><img src="' + RUTA + 'escena-' + id + '.webp" alt="' + esc(l ? l.n + ': ' + l.que : '') + '" draggable="false">' + vida(id) + '</div>'; }
    e.hidden = false;
  }
  function pintaPergamino() {
    const P = UI.P, pg = UI.q('#pt-pergamino');
    if (P.fin) { pg.hidden = true; pintaEscena(null); return; }
    if (UI.hito && !UI.lugar) { pintaEscena(null);
      const ht = (UI.hitos || []).find(x => x.id === UI.hito);
      if (ht) { pg.hidden = false; pg.className = 'hito'; pg.setAttribute('data-lugar', 'hito-' + ht.id);
        pg.innerHTML = cabecera(ht.cinta) + '<div class="pt-perg-vineta"><img src="' + RUTA + 'hito-' + ht.id + '.svg" alt="" width="64" height="64"><p class="pt-linea">' + esc(ht.texto) + '</p></div>'
          + (ht.viejo ? '<p class="pt-linea"><small>Se aprobó en un año pasado y sigue en la ciudad.</small></p>' : '');
        pg.scrollTop = 0; return; }
      UI.hito = null;
    }
    const id = UI.lugar; pintaEscena(id); if (!id) { pg.hidden = true; pg.className = ''; return; }
    const l = LUGARES.find(x => x.id === id), lista = UI.acc[id] || [];
    const duelo = !!P.duelo && id === 'asamblea', juicio = id === 'tribunal' && !!P.juicio && !UI.paso;   // PL4c: el juicio, alto y sin viñeta
    pg.hidden = false; pg.className = duelo || juicio ? 'alto' : 'esc'; pg.setAttribute('data-lugar', id);
    let h = '';
    if (UI.paso) {
      const a = UI.paso;
      h = cabecera(a.nombre, '') + '<p class="pt-linea pt-elige">' + ARTE().icono(a.id, 40) + '<span>' + (a.id === 'preguntar' ? '¿Con qué prueba?' : a.id === 'contraatacar' ? '¿Con qué secreto?' : '¿A quién o a qué?') + '</span><span class="pt-a-c" aria-label="' + esc(fraseCoste(a.coste)) + '">' + chipsCoste(a.coste) + '</span></p>'
        + '<div class="pt-lista">' + a.objetivos.map(o => '<button type="button" class="pt-objetivo" data-o="' + esc(o) + '"><span class="pt-o-ico">' + iconoObjetivo(P, a.id, o) + '</span><span class="pt-o-txt">' + esc(fraseObjetivo(P, a.id, o)) + '</span></button>').join('') + '</div>'
        + '<button type="button" class="pt-atras" data-x="atras"><b aria-hidden="true">‹</b> Elegir otra cosa</button>';
    } else {
      if (duelo) h += htmlDuelo(); else {
        h += cabecera(l.n, '', id) + (juicio ? '' : '<p class="pt-lema">' + esc(l.que) + '</p>');   // PL6: sin friso, la escena pintada va detrás
        if (id === 'tribunal') h += htmlJuicio();
        if (id === 'santuario') h += htmlSantuario();
        if (id === 'puerto') h += htmlPuerto();
      }
      if (UI.msg && UI.msgLugar === id && !(id === 'santuario' && P.oraculo && /^Consultas el oráculo/.test(UI.msg))) h += '<p class="pt-resultado">' + esc(UI.msg) + '</p>';
      if (lista.length) h += '<div class="pt-lista pt-rejilla n' + (lista.length <= 4 ? lista.length : 3) + '">' + lista.map(a => botonAccion(a)).join('') + '</div>';
      else if (!duelo) h += '<p class="pt-vacio">Nada que hacer aquí en esta estación.</p>';
    }
    pg.innerHTML = h; pg.scrollTop = 0;
  }

  // ---------- Fin del año ----------
  const FIN_TXT = { sigue: 'El año acaba y sigues en Atenas con tu casa en pie.', desterrado: 'Los jueces te condenan y te destierran diez años. Tu casa se queda sin cabeza.', revuelta: 'El pueblo pierde la paciencia y se alza en la ciudad. El año acaba en revuelta.' };
  const VEREDICTO = { limpio: 'Los jueces te absuelven.', multa: 'Te condenan a una multa.', cargo: 'Pierdes el cargo del año.', destierro: 'Te condenan al destierro.', ninguno: 'Nadie te acusó.' };
  function pintaFin() {
    const P = UI.P, el = UI.q('#pt-fin'), A = ARTE(); if (!P.fin) { el.hidden = true; return; }
    if (!P.vasijaGuardada) { P.vasijaGuardada = true; guardaVasija(P); guarda(); pintaHitos(); }
    const t = P.casas.tuya, v = P.veredicto, N = A.COL.negro;
    let h = '<div class="pt-fin-caja"><div class="pt-perg-cab"><b class="pt-perg-titulo">Fin del año</b></div><div class="pt-fin-emblema">' + A.emblemaFin(P.fin.resultado) + '</div><p class="pt-resultado">' + esc(FIN_TXT[P.fin.resultado] || P.fin.cronica || 'El año ha terminado.') + '</p>'
      + '<p class="pt-linea pt-fin-cifras"><span class="pt-cz" aria-label="plata ' + t.plata + '">' + A.mini('plata', 20, N) + '<b>' + t.plata + '</b></span><span class="pt-cz" aria-label="fama ' + t.fama + '">' + A.mini('fama', 20, N) + '<b>' + t.fama + '</b></span><span class="pt-cz" aria-label="discordia ' + P.discordia + ' de 6">' + A.mini('discordia', 20) + '<b>' + P.discordia + '/6</b></span></p>';
    // Lo votado: el hito de cada asunto, sus piedras blancas y negras y un sello de sí o no. El tribunal: una piedra por juez.
    if (P.votos.length) h += '<b class="pt-sub">Lo votado</b><ul class="pt-votos">' + P.votos.map(x => { const a = asuntoDe(P, x.asunto), si = x.resultado === 'si';
      return '<li class="' + (si ? 'si' : 'no') + '" aria-label="«' + esc(a ? a.nombre : x.asunto) + '»: ' + (si ? 'se aprueba' : 'se rechaza') + ' (' + x.piedras.si + ' a ' + x.piedras.no + ' piedras)"><img src="' + RUTA + 'hito-' + esc(x.asunto) + '.svg" alt="" width="34" height="34"><span class="pt-v-n">' + esc(a ? a.nombre : x.asunto) + '</span><span class="pt-v-p">' + A.piedras(1, true) + '<b>' + x.piedras.si + '</b>' + A.piedras(1, false) + '<b>' + x.piedras.no + '</b></span><i>' + (si ? 'Sí' : 'No') + '</i></li>'; }).join('') + '</ul>';
    h += '<b class="pt-sub">El tribunal</b><p class="pt-linea pt-tribunal-fin">' + (v && v.de ? '<span aria-label="' + v.culpables + ' de ' + v.de + ' jueces te hallan culpable">' + A.piedras(v.culpables, false) + A.piedras(v.de - v.culpables, true) + '</span>' : A.icono('dar_cuentas', 30)) + '<span>' + esc(v ? (VEREDICTO[v.tipo] || '') : 'No llegaste al invierno.') + '</span></p>';
    h += '<b class="pt-sub">La vasija del año</b>' + htmlVasija('', null, 'fin') + htmlVasijasPasadas(1)
      + '<div class="pt-fin-botones"><button type="button" id="pt-otro" class="pt-otro">Otro año</button><button type="button" id="pt-fin-salir" class="pt-cerrar">Salir</button></div></div>';
    el.innerHTML = h; el.hidden = false; el.scrollTop = 0;
    UI.q('#pt-pergamino').hidden = true; alejaCamara();
  }

  // ---------- Acciones ----------
  function cinta(txt, ms) {
    const c = UI.q('#pt-cinta'); if (!txt) { c.hidden = true; return; }
    c.textContent = txt; c.hidden = false; c.classList.remove('sube'); void c.offsetWidth; c.classList.add('sube');
    clearTimeout(UI.tcinta); UI.tcinta = setTimeout(() => { if (UI) c.hidden = true; }, ms || 3200);
  }
  // Tras cualquier cambio: guardar, repintar y abrir solo el debate o el juicio cuando toque
  function despues(estAntes) {
    const P = UI.P; guarda(); pintaCifras(); pintaHitos(); UI.acc = accionesPorLugar();
    if (P.fin) { UI.lugar = null; pintaMedallones(); pintaPasar(); pintaFin(); return; }
    if (P.duelo) { if (UI.lugar !== 'asamblea') { UI.msg = ''; UI.paso = null; UI.lugar = 'asamblea'; enfoca('asamblea', true); } }
    else if (P.estacion !== estAntes) {
      UI.msg = ''; UI.paso = null; UI.juicioVisto = false;
      if (P.estacion === 3 && P.juicio) { UI.juicioVisto = true; UI.lugar = 'tribunal'; enfoca('tribunal', true); }
      else { UI.lugar = null; alejaCamara(); enfoca(ESTACION_INICIO[Math.min(P.estacion, 3)], false); }
    } else if (UI.lugar === 'asamblea' && !P.duelo && UI.estabaDuelo) { UI.lugar = null; alejaCamara(); }
    UI.estabaDuelo = !!P.duelo;
    pintaMedallones(); pintaPasar(); pintaPergamino();
  }
  function juega(id, obj) {
    const est = UI.P.estacion, lugarAntes = UI.lugar, r = REG().jugar(UI.P, id, obj);
    UI.paso = null; UI.msg = r.texto || ''; UI.msgLugar = lugarAntes;
    if (UI.P.duelo || lugarAntes === 'asamblea') UI.msgLugar = 'asamblea';
    if (UI.P.estacion !== est || UI.P.fin) cinta(r.texto);
    despues(est);
    if (!r.ok) { UI.msg = r.texto; UI.msgLugar = UI.lugar; pintaPergamino(); }
  }
  function pasa() {
    if (UI.P.fin) return;
    const est = UI.P.estacion, r = REG().pasar(UI.P);
    UI.msg = ''; cinta(r.texto); if (UI.P.duelo) { UI.msg = r.texto; UI.msgLugar = 'asamblea'; }
    despues(est);
  }
  function nuevoAnio() {
    const sem = (Math.floor(Math.random() * 1e6) + 1) | 0;
    UI.P = REG().nueva({ polis: UI.polis, semilla: sem }); UI.lugar = null; UI.paso = null; UI.msg = ''; UI.estabaDuelo = false;
    UI.q('#pt-fin').hidden = true; UI.vasOn = false; UI.vasPas = null; pintaVasija(); alejaCamara(); guarda(); pintaCifras(); pintaHitos(); pintaMedallones(); pintaPasar(); pintaPergamino();
    enfoca(ESTACION_INICIO[0], false);
  }
  function clic(e) {
    const es = e.target.closest('[data-esc], [data-esc-paso]');
    if (es) { const caja = es.closest('[data-vb]'), B = caja && UI.vb[caja.getAttribute('data-vb')]; if (!B) return;
      B.sel = es.hasAttribute('data-esc') ? +es.getAttribute('data-esc') : Math.max(0, Math.min(B.E.length - 1, B.sel + (+es.getAttribute('data-esc-paso'))));
      caja.innerHTML = htmlBloqueVasija(caja.getAttribute('data-vb')); return; }
    const t = e.target.closest('button'); if (!t) return;
    if (t.id === 'pt-salir' || t.id === 'pt-fin-salir') return cerrar();
    if (t.id === 'pt-pasar') return pasa();
    if (t.id === 'pt-vasija') { UI.vasOn = true; UI.vasPas = null; return pintaVasija(); }
    if (t.getAttribute('data-x') === 'cerrar-vasija') { UI.vasOn = false; return pintaVasija(); }
    if (t.hasAttribute('data-pas')) { UI.vasOn = true; UI.vasPas = +t.getAttribute('data-pas'); return pintaVasija(); }   // PL4c: también desde el final del año
    if (t.classList.contains('pt-hito')) { const id = t.getAttribute('data-hito'); return UI.hito === id ? cerrarLugar() : abrirHito(id); }
    if (t.id === 'pt-otro') return nuevoAnio();
    if (t.classList.contains('pt-medallon')) { const id = t.getAttribute('data-lugar'); return UI.lugar === id ? cerrarLugar() : abrirLugar(id); }
    if (t.getAttribute('data-x') === 'cerrar') return cerrarLugar();
    if (t.getAttribute('data-x') === 'atras') { UI.paso = null; return pintaPergamino(); }
    if (t.classList.contains('pt-objetivo')) { return juega(UI.paso.id, t.getAttribute('data-o')); }
    if (t.classList.contains('pt-accion') && t.hasAttribute('data-id')) {
      const a = (UI.acc[UI.lugar] || []).find(x => x.id === t.getAttribute('data-id')); if (!a) return;
      if (a.objetivos) { UI.paso = a; return pintaPergamino(); }
      return juega(a.id);
    }
  }

  // ---------- PL7b: modo «Una época» (Atenas de Solón): un medio año por pantalla ----------
  const GUARDA_EP = 'aqvila-politeia-epoca-v1';
  const CASAS_EP = ['caballo', 'delfin', 'carnero', 'gallo'];
  const CORTO_EP = { grano: 'Grano', obras: 'Obras', fiesta: 'Fiesta', tratado: 'Tratado', leva: 'Leva', arbitraje: 'Arbitraje', purificacion: 'Purificar', banquete: 'Banquete', guardia: 'Guardia', ley: 'Ley de Solón' };
  const DESEO_ICO = { nopagar: 'nopagar' };
  const EP = () => REG().epoca;
  const epHtml = s => ARTE().epIcono(s, 40);
  function leeEpoca() {
    try { const s = root.localStorage.getItem(GUARDA_EP); if (!s) return null; const E = JSON.parse(s); if (E && E.modo === 'epoca' && !E.fin && E.casas && E.plan) return EP().migra(E); } catch (e) { /* nada */ }
    return null;
  }
  function guardaEpoca() { try { if (UI.P.fin) root.localStorage.removeItem(GUARDA_EP); else root.localStorage.setItem(GUARDA_EP, JSON.stringify(UI.P)); } catch (e) { /* se juega igual */ } }
  const trato3 = t => t >= 1 ? 'bien' : t <= -1 ? 'mal' : 'serio';
  const yoDe = t => Mayus(String(t || '').replace(/\ble\b/g, 'me').replace(/\bsu\b/g, 'mi').replace(/\bsus\b/g, 'mis'));

  // Concordancia de género y número para «sigue», «atajada» y «Atajada»
  const concuerda = s => ({ sigue: s.pl ? 'siguen' : 'sigue', ataja: (s.g === 'f' ? 'atajada' : 'atajado') + (s.pl ? 's' : ''), sello: s.pl ? (s.g === 'f' ? 'Atajadas' : 'Atajados') : (s.g === 'f' ? 'Atajada' : 'Atajado') });
  function htmlDaEp(id, suceso, ef) {
    const A = ARTE(), r0 = DAT().REMEDIOS[id] || {}, ic = [], r = Object.assign({}, r0), E_ = ef || {};
    if (E_.concordia != null) r.concordia = E_.concordia; if (E_.lazos != null) r.lazos = E_.lazos; if (E_.pueblo != null) r.pueblo = E_.pueblo;
    if (suceso !== 'paz' && r.crisis && r.crisis[suceso] > 0) ic.push('<span class="pt-ep-da ata">' + A.epMini(suceso, 16, '#ffb59a') + '<b>−' + r.crisis[suceso] + '</b></span>');
    const b = E_.bonanza != null ? E_.bonanza : suceso === 'paz' ? r.bonPaz : r.bonCrisis; if (b) ic.push('<span class="pt-ep-da">' + A.epMini('bonanza', 16, '#e3a548') + '<b>+' + b + ' bonanza</b></span>');
    if (id === 'guardia') ic.push('<span class="pt-ep-da riesgo" title="Las casas con trato bajo se arman: cada una quita 0,5 de concordia cada medio año. Si dos casas te odian, te matan.">' + A.epMini('guardia', 16, '#ffb59a') + '<b>⚠ −0,5 por casa armada</b></span><span class="pt-ep-da riesgo"><b>2 enemigas: te matan</b></span>');
    if (r.concordia > 0) ic.push('<span class="pt-ep-da">' + A.epMini('concordia', 16, '#f4e7c8') + '<b>+' + r.concordia + ' concordia</b></span>');
    if (r.lazos) ic.push('<span class="pt-ep-da">' + A.epMini('lazos', 16, '#9fb3c4') + '<b>+' + r.lazos + ' lazos</b></span>');
    if (r.pueblo) ic.push('<span class="pt-ep-da" title="Ánimo del pueblo">' + A.epMini('pueblo', 16, r.pueblo > 0 ? '#e3a548' : '#e0654f') + '<b>' + (r.pueblo > 0 ? '+' : '−') + Math.abs(r.pueblo) + ' pueblo</b></span>');
    if (id === 'ley' && r.deudas) ic.push('<span class="pt-ep-da ata">' + A.epMini('deudas', 16, '#ffb59a') + '<b>−' + r.deudas + '</b></span>');
    if (id === 'tratado') ic.push('<span class="pt-ep-da" title="Con un solo lazo de 3 o más con una tierra, sumas +1 en Salamina. Dos lazos de 2 no suman.">' + A.epMini('guerra', 16, '#f4e7c8') + '<b>3 lazos con una tierra: +1 en Salamina</b></span>');
    if (r.battle) ic.push('<span class="pt-ep-da" title="Suma en la batalla de Salamina">' + A.epMini('guerra', 16, '#f4e7c8') + '<b>+' + r.battle + ' Salamina</b></span>');
    const tr = id === 'banquete' ? r.tratoObj : id === 'leva' ? r.gallo : id === 'guardia' ? r.tratoTodas : 0;
    if (tr) ic.push('<span class="pt-ep-da" title="Trato: cómo te mira esa casa">' + A.cara(tr > 0 ? 'bien' : 'mal', 16) + '<b>' + (tr > 0 ? '+' : '−') + Math.abs(tr) + ' trato' + (id === 'guardia' ? ' (todas)' : id === 'leva' ? ' Gallo' : '') + '</b></span>');
    return ic.join('');
  }
  function htmlHojaEp() {
    const A = ARTE(), E = UI.P, h = UI.hoja, RM = DAT().REMEDIOS, r = RM[h.id], a = EP().acciones(E).find(x => x.id === h.id); if (!a) return '';
    const NOM = { caballo: 'Caballo', delfin: 'Delfín', carnero: 'Carnero', gallo: 'Gallo' };
    const obj = a.objetivos ? '<div class="pt-ep-objs" role="group" aria-label="¿Para quién?">' + a.objetivos.map(o => '<button type="button" class="pt-ep-obj' + (h.obj === o ? ' on' : '') + '" data-ep="obj" data-o="' + o + '">' + (NOM[o] ? A.casa(o, 34) : '') + '<small>' + esc((DAT().TIERRAS.find(t => t.id === o) || {}).nombre || NOM[o] || o) + '</small></button>').join('') + '</div>' : '';
    const quien = k => { const K = E.casas[k]; if (K.deseo === h.id && !K.cumplido && (h.id !== 'banquete' || h.obj === k)) return ['+1, es su deseo', 'bien']; return a.coste >= 2 ? ['−1 trato', 'mal'] : ['sin queja', '']; };
    const tu = a.paga.includes('tu'), pue = a.paga.includes('pueblo'), ricos = a.paga.filter(x => x.indexOf('rico:') === 0).map(x => x.slice(5));
    return '<div class="pt-ep-hoja-caja" role="dialog" aria-label="¿Quién paga?"><div class="pt-ep-hoja-cab">' + A.epIcono(h.id, 40) + '<b>¿Quién paga?</b><span>' + esc(CORTO_EP[h.id] || r.nombre) + ' · ' + a.coste + '</span><button type="button" class="pt-ep-x" data-ep="cerrar">Cerrar</button></div>' + obj
      + '<small class="pt-ep-trato">Trato: cómo te mira esa casa</small><div class="pt-ep-pagan">'
      + '<button type="button" class="pt-ep-paga" data-ep="paga" data-p="tu"' + (tu ? '' : ' disabled') + '>' + A.epIcono('tu', 50) + '<b>Tu bolsa</b><em>' + (tu ? '−' + a.coste + ' plata' : 'sin plata') + '</em></button>'
      + '<div class="pt-ep-paga rico' + (ricos.length ? '' : ' off') + '">' + A.epIcono('rico', 50) + '<b>Un rico</b>' + (ricos.length ? '<span class="pt-ep-ricos">' + ricos.map(k => { const q = quien(k); return '<button type="button" class="pt-ep-ric ' + q[1] + '" data-ep="paga" data-p="rico:' + k + '" aria-label="Paga la casa del ' + NOM[k] + '">' + A.casa(k, 38) + '<em>' + q[0] + '</em></button>'; }).join('') + '</span>' : '<em>nadie puede</em>') + '</div>'
      + '<button type="button" class="pt-ep-paga" data-ep="paga" data-p="pueblo"' + (pue ? '' : ' disabled') + '>' + A.epIcono('pueblo', 50) + '<b>El pueblo</b><em class="' + (a.coste >= 2 ? 'mal' : '') + '">' + (a.coste >= 2 ? 'el pueblo se enfada: −1 pueblo' : 'el pueblo paga') + '</em></button></div></div>';
  }

  // ---------- PL8b: el paseo por la ciudad (mapa con lugares y casas, hoja de lugar, ficha de casa) ----------
  // Posiciones en % del hueco que deja la barra de arriba y el problema de abajo.
  const LUG_PA = [{ id: 'santuario', n: 'Santuario', x: 62, y: 10 }, { id: 'asamblea', n: 'Asamblea', x: 50, y: 47 }, { id: 'agora', n: 'Ágora', x: 22, y: 70 }, { id: 'puerto', n: 'Puerto', x: 56, y: 87 }];
  const CASA_PA = { caballo: [14, 46], gallo: [34, 26], carnero: [84, 24], delfin: [86, 62] };
  const QUIEN = { caballo: 'Terratenientes de la llanura', delfin: 'Navieros de la costa', carnero: 'Pastores del monte', gallo: 'Hoplitas del campo' };
  const VERBO = { grano: 'Comprar grano', tratado: 'Firmar un tratado', obras: 'Encargar obras', arbitraje: 'Pedir un arbitraje', guardia: 'Tomar guardia', fiesta: 'Celebrar la fiesta', purificacion: 'Purificar la ciudad', leva: 'Reclutar la leva' };
  const VOTO_T = { si: 'Sí', no: 'No', duda: 'Duda' }, VOTO_G = { si: '✓', no: '✕', duda: '?' };
  const NOM_CASA = { caballo: 'Caballo', delfin: 'Delfín', carnero: 'Carnero', gallo: 'Gallo' };
  const accionesVer = E => EP().acciones(E);   // PL8c: sin pasos, acciones() las lista con sinPasos
  const quienPaga = a => {
    if (!(a.coste > 0)) return 'Gratis';
    const q = []; if (a.paga.includes('tu')) q.push('tú'); if (a.paga.some(x => x.indexOf('rico:') === 0)) q.push('un rico'); if (a.paga.includes('pueblo')) q.push('el pueblo');
    return a.coste + ' plata · ' + (q.length ? 'paga ' + q.join(', ').replace(/, ([^,]*)$/, ' o $1') : 'sin plata');
  };
  const jarraPa = (nom, v, max, col, txt) => '<span class="pt-pa-jarra" aria-label="' + nom + ' ' + txt + '"><span class="j"><i style="height:' + Math.max(4, Math.min(100, v / max * 100)) + '%;background:' + col + '"></i></span><span><small>' + nom + '</small><b>' + txt + '</b></span></span>';
  function htmlBarraPa(R0, E) {
    const A = ARTE(), n = Math.min(R0.turno + 1, R0.turnos);
    let ps = ''; for (let i = 0; i < 3; i++) ps += '<i class="' + (i < E.pasos ? '' : 'no') + '"></i>';
    return '<div class="pt-pa-f1"><b class="pt-ep-tit tit">Atenas · ' + R0.anio + ' a.C.</b><span class="pt-pa-medio">' + A.epMini(R0.mitad === 'sol' ? 'sol' : 'lluvia', 22, R0.mitad === 'sol' ? '#e3a548' : '#9fb3c4') + '<span>Medio año ' + n + '/' + R0.turnos + '</span></span>'
      + '<button type="button" id="pt-ayuda" data-ep="ayuda" aria-label="Cómo se lee">?</button><button type="button" id="pt-salir">Salir</button></div>'
      + '<div class="pt-pa-f2">' + jarraPa('Concordia', R0.concordia, 10, '#7a9a3c', EP().fm(R0.concordia)) + jarraPa('Bonanza', R0.bonanza, 8, '#d9a12b', String(R0.bonanza)) + jarraPa('Lazos', R0.lazos, 18, '#4a86a8', String(R0.lazos))
      + '<span class="pt-pa-plata" aria-label="Plata ' + E.plata + '">' + A.mini('plata', 20, '#e3a548') + '<b>' + E.plata + '</b></span>'
      + '<span class="pt-pa-pasos" aria-label="Pasos: ' + E.pasos + ' de 3"><small>Pasos</small><span>' + ps + '</span></span></div>';
  }
  function htmlPinsPa(E) {
    const A = ARTE(), acc = accionesVer(E), vt = EP().votos(E).grupos;
    const lug = LUG_PA.map(l => { const n = E.pasos > 0 ? acc.filter(a => a.lugar === l.id).length : 0, vota = l.id === 'asamblea';
      return '<button type="button" class="pt-pa-pin lug' + (vota ? ' vota' : '') + '" data-ep="lugar" data-id="' + l.id + '" style="left:' + l.x + '%;top:' + l.y + '%" aria-label="' + l.n + '"><span class="ro"><img src="' + RUTA + 'vineta-' + l.id + '.svg" width="64" height="38" alt="" draggable="false"></span>'
        + (n ? '<i class="n">' + n + '</i>' : '') + '<span class="et">' + l.n + (vota ? ' · vota hoy' : '') + '</span></button>'; }).join('');
    const cas = CASAS_EP.map(c => { const g = vt.find(x => x.id === c), k = E.casas[c], hecha = E.usadas.includes('casa:' + c), pos = CASA_PA[c];
      return '<button type="button" class="pt-pa-pin casa ' + g.voto + (hecha ? ' hecha' : '') + '" data-ep="casa" data-id="' + c + '" style="left:' + pos[0] + '%;top:' + pos[1] + '%" aria-label="Casa del ' + NOM_CASA[c] + ', votará ' + VOTO_T[g.voto] + '"><span class="ro">' + A.casa(c, 50) + '</span>'
        + '<span class="cara">' + A.cara(trato3(k.trato), 22) + '</span><i class="vt" aria-hidden="true">' + VOTO_G[g.voto] + '</i><span class="et">' + NOM_CASA[c] + (hecha ? ' ✓' : '') + '</span></button>'; }).join('');
    return lug + cas;
  }
  const minus = t => t ? t.charAt(0).toLowerCase() + t.slice(1) : '';
  function htmlPiePa(R0, E) {
    const A = ARTE(), s = R0.suceso, paz = s.id === 'paz', max = Math.max(s.fuerza, (UI.fuerzaIni || {})[R0.turno] || 0, 3), v = R0.votos;
    return '<div class="pt-pa-prob"><div class="r1">' + A.epIcono(s.id, 46) + '<span class="t"><b>' + esc(s.nombre) + '</b><span class="l">' + (paz ? '<em>Sin crisis</em>' : A.llamas(s.fuerza, max, 18)) + (R0.aviso ? '<em class="av">' + esc(R0.aviso.corto || R0.aviso.texto) + '</em>' : '') + '</span></span></div>'
      + '<div class="vota"><span class="mh" aria-hidden="true">' + htmlHemi(v, E) + '</span><span class="tx">Hoy se vota: <b>' + esc(minus(R0.asunto ? R0.asunto.nombre : '')) + '</b><i class="sep"> · </i><em>Sí ' + v.si + ' · hacen falta ' + v.mayoria + '</em></span></div></div>'
      + '<button type="button" class="pt-pa-ir" data-ep="pasar">Ir a la asamblea</button>';
  }
  // Una fila de acción en la hoja de un lugar
  function htmlFilaAccionPa(a, R0) {
    const A = ARTE(), sin = !!a.sinPasos, sinPlata = a.coste > 0 && !a.paga.length, off = sin || sinPlata, nom = VERBO[a.id] || a.nombre;
    return '<div class="pt-pa-acc"><div class="arr">' + A.epIcono(a.id, 46) + '<div class="tx"><b>' + esc(a.nombre) + '</b><span class="da">' + htmlDaEp(a.id, R0.suceso.id, a.efecto) + '</span><small>' + esc(quienPaga(a)) + '</small></div></div>'
      + '<button type="button" class="pt-pa-bt" data-ep="hacer" data-id="' + a.id + '"' + (off ? ' disabled' : '') + '>' + esc(nom) + '<small>' + (sin ? 'Sin pasos' : sinPlata ? 'Sin plata' : '1 paso') + '</small></button></div>';
  }
  function htmlLugarPa(id, R0) {
    const E = UI.P, l = LUG_PA.find(x => x.id === id), acc = accionesVer(E).filter(a => a.lugar === id);
    const cab = '<div class="pt-pa-cab"><img src="' + RUTA + 'vineta-' + id + '.svg" width="64" height="38" alt=""><b class="tit">' + l.n + '</b><span>' + E.pasos + (E.pasos === 1 ? ' paso · ' : ' pasos · ') + E.plata + ' plata</span><button type="button" class="pt-ep-x" data-ep="volver">Cerrar</button></div>';
    if (id === 'asamblea') {
      const v = EP().votos(E);
      return cab + '<div class="pt-pa-bloque"><span class="k">Hoy se vota</span>' + esc(R0.asunto ? R0.asunto.nombre : '') + '</div>' + htmlConteoPa(v) + htmlFilasVotoPa(v, false)
        + '<button type="button" class="pt-pa-ir" data-ep="pasar">Ir a la asamblea</button>';
    }
    return cab + (acc.length ? acc.map(a => htmlFilaAccionPa(a, R0)).join('') : '<p class="pt-pa-vacio">Hoy no hay nada que hacer aquí.</p>');
  }
  const htmlConteoPa = v => '<div class="pt-pa-cuenta" aria-label="Sí ' + v.si + ', Duda ' + v.duda + ', No ' + v.no + '"><span class="si">Sí <b>' + v.si + '</b></span><span>Duda <b>' + v.duda + '</b></span><span class="no">No <b>' + v.no + '</b></span><small>Hacen falta ' + v.mayoria + ' de ' + v.total + '</small></div>';
  function htmlFilasVotoPa(v, conv) {
    const A = ARTE(), E = UI.P, acc = conv ? EP().acciones(E) : [];
    return v.grupos.map(g => { const c = acc.find(a => a.id === 'convencer:' + g.id);
      const der = c ? '<button type="button" class="pt-pa-mini" data-ep="convencer" data-g="' + g.id + '">Convencer<small>1 paso</small></button>' : '<span class="pt-pa-voto ' + g.voto + '">' + VOTO_T[g.voto] + '</span>';
      return '<div class="pt-pa-fila">' + (g.id === 'pueblo' ? A.epMini('pueblo', 40, '#e3a548') : A.casa(g.id, 40)) + '<div class="nm">' + esc(g.nombre) + ' · ' + g.votos + ' votos<small>' + esc(g.porque) + '</small></div>' + der + '</div>'; }).join('');
  }
  // ---------- PL8c: la asamblea (hemiciclo de 21 votos) y el resumen del medio año ----------
  const COL_V = { si: '#8fb04a', no: '#d6483a', duda: '#d9a441' };
  let ASIENTOS = null;
  // 21 asientos en tres filas (5, 7 y 9) ordenados de izquierda a derecha: cada grupo ocupa una cuña seguida
  function asientos() {
    if (ASIENTOS) return ASIENTOS; const a = [];
    [[60, 5], [90, 7], [120, 9]].forEach(f => { for (let k = 0; k < f[1]; k++) { const t = Math.PI * (1 - k / (f[1] - 1)); a.push({ x: +(150 + f[0] * Math.cos(t)).toFixed(1), y: +(148 - f[0] * Math.sin(t)).toFixed(1), t: +t.toFixed(4), r: f[0] }); } });
    a.sort((p, q) => q.t - p.t || p.r - q.r); return (ASIENTOS = a);
  }
  function htmlHemi(v, E) {
    const S = asientos(), mv = (E && E.mueve) || {}; let i = 0, d = '';
    for (const g of v.grupos) for (let k = 0; k < g.votos; k++) { const a = S[i++]; d += '<circle class="' + g.voto + (mv[g.id] ? ' mv' : '') + '" data-g="' + g.id + '" cx="' + a.x + '" cy="' + a.y + '" r="14" fill="' + COL_V[g.voto] + '" stroke="#f4e7c8" stroke-width="2.5"/>'; }
    return '<svg class="pt-hemi" viewBox="0 0 300 168" role="img" aria-label="Hemiciclo: Sí ' + v.si + ', Duda ' + v.duda + ', No ' + v.no + '">' + d + '<rect x="132" y="158" width="36" height="9" rx="3" fill="#b8793a" stroke="#f4e7c8" stroke-width="1.5"/></svg>';
  }
  const barraAs = (R0, E) => '<div class="pt-pa-barra pt-as-barra">' + htmlBarraPa(R0, E) + '</div>';
  function htmlFilasAs(v, E) {
    const A = ARTE(), acc = EP().acciones(E);
    return v.grupos.map(g => { const c = acc.find(a => a.id === 'convencer:' + g.id), pu = g.id === 'pueblo';
      const der = c ? '<button type="button" class="pt-pa-mini" data-ep="convencer" data-g="' + g.id + '"' + (c.sinPasos ? ' disabled' : '') + '>Convencer<small>' + (c.sinPasos ? 'Sin pasos' : '1 paso') + '</small></button>' : '<span class="pt-pa-voto ' + g.voto + '">' + VOTO_T[g.voto] + '</span>';
      return '<div class="pt-as-fila ' + g.voto + (E.mueve && E.mueve[g.id] ? ' mv' : '') + '" data-g="' + g.id + '">' + (pu ? A.epMini('pueblo', 38, '#e3a548') : A.casa(g.id, 38)) + '<div class="nm"><b>' + esc(pu ? 'Pueblo' : NOM_CASA[g.id]) + ' · ' + g.votos + ' votos</b><small>' + esc(g.porque) + '</small></div>' + der + '</div>'; }).join('');
  }
  function htmlAsambleaPa(R0) {
    const E = UI.P, v = EP().votos(E), falta = Math.max(0, v.mayoria - v.si);
    return '<div class="pt-as-izq">' + barraAs(R0, E) + '<div class="pt-as-asunto"><span class="k">Hoy se vota</span><b>' + esc(R0.asunto ? R0.asunto.nombre : '') + '</b></div>'
      + '<div class="pt-as-hemi" id="pt-as-hemi">' + htmlHemi(v, E) + '</div>'
      + '<div class="pt-as-cuenta" aria-label="Sí ' + v.si + ', Duda ' + v.duda + ', No ' + v.no + '"><div class="g"><b class="' + (falta ? '' : 'ya') + '">Sí ' + v.si + '</b><span>' + (falta ? 'faltan ' + falta : '¡hay mayoría!') + '</span></div><div class="s"><span class="d">Duda ' + v.duda + '</span><span class="n">No ' + v.no + '</span><small>Hacen falta ' + v.mayoria + ' de ' + v.total + '</small></div></div></div>'
      + '<div class="pt-as-der"><div class="pt-as-filas">' + htmlFilasAs(v, E) + '</div><button type="button" class="pt-pa-ir pt-as-votar" data-ep="votar">Votar</button></div>';
  }
  const SALTO = { concordia: ['Concordia', '#7a9a3c', 10], bonanza: ['Bonanza', '#d9a12b', 8], lazos: ['Lazos', '#4a86a8', 18], pueblo: ['Pueblo', '#e3a548', 8] };
  function jarraRs(k, a, d) {
    const m = SALTO[k], dif = Math.round((d - a) * 10) / 10, f = k === 'concordia' ? EP().fm : String, cls = dif > 0 ? 'sube' : dif < 0 ? 'baja' : 'igual';
    return '<div class="pt-rs-j ' + cls + '" aria-label="' + m[0] + ' de ' + f(a) + ' a ' + f(d) + '"><span class="j"><i style="height:' + Math.max(5, Math.min(100, d / m[2] * 100)) + '%;background:' + m[1] + '"></i></span><span class="tx"><small>' + m[0] + '</small><b>' + f(a) + '<u aria-hidden="true">→</u>' + f(d) + '</b><em aria-hidden="true">' + (dif > 0 ? '▲' : dif < 0 ? '▼' : '=') + '</em></span></div>';
  }
  // Como mucho tres líneas: lo que viene siempre; y dos más por orden de interés
  function lineasRs(E, M) {
    const A = ARTE(), L = [], rec = (M.recuerdan || []).slice().sort((a, b) => a.s - b.s)[0];
    if (((E.libro || {}).concordia || []).some(l => l.c === 'stasis')) L.push({ ico: A.epIcono('bandos', 34, '#ffb59a'), t: 'Stasis: la ciudad se parte en bandos', cls: 'mal' });
    for (const pr of (M.promesas || [])) L.push({ ico: A.cara(pr.tipo === 'rota' ? 'mal' : 'bien', 34), t: pr.texto, cls: pr.tipo === 'rota' ? 'mal' : 'bien' });
    if (rec) L.push({ ico: A.casa(rec.casa, 34), t: rec.texto, cls: rec.s < 0 ? 'mal' : 'bien' });
    const sale = L.slice(0, 3); if (M.viene) sale.push({ ico: A.epMini(E.turno % 2 ? 'sol' : 'lluvia', 34, '#e3a548'), t: M.viene, cls: 'viene' });
    return sale;
  }
  // PL8e: las líneas del libro que explican cada cambio de las jarras (las 4 de más peso)
  const NOM_JARRA = { concordia: 'Concordia', bonanza: 'Bonanza', pueblo: 'Pueblo' };
  function htmlLibroRs(E, M) {
    const nc = M.ley ? M.ley.crisis : '', L = [];
    for (const m of ['concordia', 'bonanza', 'pueblo']) for (const l of ((E.libro || {})[m] || [])) {
      const x = EP().lineaLibro(m, l, nc); if (!x) continue;
      L.push({ m, num: x.num, causa: x.causa, tono: x.tono, w: x.num === '' ? 3 : Math.abs(l.n) });
    }
    const top = L.filter(x => x.w > 0).sort((a, b) => b.w - a.w).slice(0, 4);
    return top.length ? '<ul class="pt-rs-libro" aria-label="Por qué cambiaron las jarras">' + top.map(x => '<li class="' + x.tono + '"><b>' + (x.num ? esc(NOM_JARRA[x.m] + ' ' + x.num) : '') + '</b><span>' + esc(x.causa) + '</span></li>').join('') + '</ul>' : '';
  }
  function htmlResumenPa(R0) {
    const E = UI.P, M = R0.medio; if (!M) return '';
    const ok = M.votacion.aprobado, a = M.antes || {}, d = M.despues || {}, L = lineasRs(E, M);
    const js = ['concordia', 'bonanza', 'lazos'].concat(a.pueblo !== d.pueblo ? ['pueblo'] : []).map(k => jarraRs(k, a[k], d[k])).join('');
    return '<div class="pt-as-izq">' + barraAs(R0, E) + '<div class="pt-rs-sello ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? 'Aprobada' : 'Rechazada') + '</b><span>' + esc(M.votacion.asunto) + ' · Sí ' + M.votacion.si + ' · hacían falta ' + leyNecesita() + '</span>' + (M.frase ? '<em>' + esc(M.frase) + '</em>' : '') + '</div>'
      + '<div class="pt-rs-jarras" aria-label="Las jarras, antes y después">' + js + '</div>' + htmlLibroRs(E, M) + '</div>'
      + '<div class="pt-as-der"><div class="pt-rs-lineas">' + L.map(l => '<p class="pt-rs-l ' + l.cls + '"><i>' + l.ico + '</i><span>' + esc(l.t) + '</span></p>').join('') + '</div>'
      + '<button type="button" class="pt-pa-ir pt-as-votar" data-ep="siguiente">Siguiente medio año</button></div>';
  }
  const trato6 = t => { let s = ''; for (let i = -3; i <= 3; i++) { if (!i) continue; s += '<i class="' + (i < 0 && t <= i ? 'm' : i > 0 && t >= i ? 'b' : '') + '"></i>'; } return '<span class="pt-pa-trato" aria-hidden="true">' + s + '</span>'; };
  // Lo que ganas al pactar con la casa (o la promesa que ya le hiciste)
  function htmlPromesaPa(c, K, cv, quiere) {
    const A = ARTE(), pr = cv.promesa, hasta = pr ? pr.hasta + 1 : 0;
    if (pr) return '<div class="pt-pa-bloque prom"><i class="ic">' + A.cara('bien', 34) + '</i><div><span class="k">Tu promesa en curso</span>«' + esc(quiere) + '». Cúmplela antes de acabar el medio año ' + hasta + ': +1 trato. Si no, −2.</div></div>';
    if (K.cumplido) return '<div class="pt-pa-bloque prom"><i class="ic">' + A.cara('bien', 34) + '</i><div><span class="k">Ya cumplido</span>Le diste lo que quería: ya ganaste +1 trato.</div></div>';
    return '<div class="pt-pa-bloque prom"><i class="ic">' + A.cara('bien', 34) + '</i><div><span class="k">Lo que ganas al pactar</span>Si prometes, su casa vota Sí hoy. Si cumples a tiempo: +1 trato; si no, −2.</div></div>';
  }
  function htmlCasaPa(c, R0) {
    const A = ARTE(), E = UI.P, RM = DAT().REMEDIOS, K = E.casas[c], cv = EP().conversa(E, c), g = EP().votos(E).grupos.find(x => x.id === c), m = K.memoria[K.memoria.length - 1];
    const quiere = K.cumplido ? 'Ya se lo diste' : K.deseo === 'nopagar' ? 'Que no le hagas pagar' : ((RM[K.deseo] || {}).nombre || K.deseo);
    const libre = !E.usadas.includes('casa:' + c) && E.pasos > 0, motivo = E.usadas.includes('casa:' + c) ? 'Ya hablaste hoy' : 'Sin pasos', t3 = trato3(K.trato);
    const EFECTO = { prometo: 'Su casa votará Sí hoy', banquete: '−1 plata · más trato', hoy_no: 'No te comprometes' };
    const hecha0 = (E.promesas || []).some(p => p.casa === c && p.estado === 'cumplida' && p.hecha === E.turno), noHay = !!cv.noHay;
    const resp = noHay ? '<p class="pt-pa-nohay">' + esc(cv.noHayTexto || 'Hoy no hay eso.') + '</p>' : cv.respuestas.map((r, i) => '<button type="button" class="pt-pa-bt' + (i ? ' sec' : '') + '" data-ep="resp" data-c="' + c + '" data-r="' + r.id + '"' + (libre ? '' : ' disabled') + '>' + esc(r.texto) + '<small>' + (libre ? EFECTO[r.id] + ' · 1 paso' : motivo) + '</small></button>').join('');
    const extra = accionesVer(E).filter(a => a.lugar === 'casa:' + c && a.id !== 'casa:' + c).map(a => htmlFilaAccionPa(a, R0)).join('');
    return '<div class="pt-pa-casa-cab"><span class="emb">' + A.casa(c, 76) + '</span><div><h2 class="tit">Casa del ' + NOM_CASA[c] + '</h2><span>' + QUIEN[c] + ' · ' + g.votos + ' votos</span></div><button type="button" class="pt-ep-x" data-ep="volver">Volver a la ciudad</button></div>'
      + '<div class="pt-pa-bloque jefe"><i class="ic">' + A.cara(t3, 34) + '</i><div><span class="k">Su jefe, ' + esc(cv.jefe) + ', dice</span>«' + esc(cv.frase) + '»</div></div>'
      + '<div class="pt-pa-dos"><div class="pt-pa-bloque"><i class="ic">' + A.epIcono(K.deseo, 34) + '</i><div><span class="k">Quiere</span>' + esc(quiere) + '</div></div>'
      + '<div class="pt-pa-bloque"><i class="ic">' + A.epMini('guerra', 30, '#f4e7c8') + '</i><div><span class="k">Recuerda</span>' + (m ? esc(Mayus(m.t)) + ' (' + m.anio + ')' : 'Nada aún') + '</div></div></div>'
      + '<div class="pt-pa-bloque votara ' + g.voto + '"><span class="pt-pa-voto ' + g.voto + '">' + VOTO_T[g.voto] + '</span><div><span class="k">Votará · trato contigo ' + trato6(K.trato) + '</span>' + esc(g.porque) + '</div></div>'
      + (hecha0 ? '<div class="pt-pa-bloque prom"><i class="ic">' + A.cara('bien', 34) + '</i><div><span class="k">Promesa</span>Cumpliste: votará Sí hoy.</div></div>' : htmlPromesaPa(c, K, cv, quiere)) + '<div class="pt-pa-resp">' + resp + '</div>' + extra;
  }
  // Aviso corto tras una acción: lo que dijo el juego y lo que cambió
  function fotoEp(E) { return { Concordia: E.concordia, Bonanza: E.bonanza, Lazos: EP().resumen(E).lazos, Pueblo: E.pueblo, Plata: E.plata }; }
  function cintaDeltas(antes, E) {
    const d = fotoEp(E), t = []; for (const k of Object.keys(d)) { const n = Math.round((d[k] - antes[k]) * 10) / 10; if (n) t.push(k + ' ' + (n > 0 ? '+' : '−') + EP().fm(Math.abs(n))); }
    return t.join(' · ');
  }
  function cintaEp(txt, extra) {
    const c = UI.q('#pt-ep-cinta'); c.innerHTML = '<b>' + esc(txt) + '</b>' + (extra ? '<span>' + esc(extra) + '</span>' : ''); c.hidden = false; c.classList.remove('sube'); void c.offsetWidth; c.classList.add('sube');
    clearTimeout(UI.tcinta); UI.tcinta = setTimeout(() => { c.hidden = true; }, 4200);
  }
  // PL8e: retoques de aspecto (plata arriba, libro del resumen, contraste de Salamina, ficha sin desplazar)
  const CSS_PL8E = `
.pt-pa-plata { flex: none; display: inline-flex; align-items: center; gap: 3px; padding: 0 2px; }
.pt-pa-plata b { font-size: 17px; line-height: 1.05; color: #e3a548; }
.pt-pa-f2 { gap: 4px; } .pt-pa-jarra { gap: 3px; } .pt-pa-jarra small { font-size: 13px; }
.pt-pa-nohay { margin: 0; padding: 10px 12px; border-radius: 10px; background: #2a2417; color: #b9ad94; font-size: 15px; line-height: 1.3; }
.pt-rs-sello em { display: block; margin-top: 2px; font-style: normal; font-size: 14px; line-height: 1.2; color: var(--c); max-width: 300px; }
.pt-rs-libro { list-style: none; margin: 4px 10px 8px; padding: 6px 8px; display: flex; flex-direction: column; gap: 3px; border-radius: 10px; background: #1b1210b3; font-size: 14px; line-height: 1.2; }
.pt-rs-libro li { display: flex; gap: 6px; align-items: baseline; border-left: 3px solid; padding-left: 6px; }
.pt-rs-libro li b { flex: none; min-width: 6.2em; white-space: nowrap; } .pt-rs-libro li span { flex: 1; min-width: 0; color: #e6d7b4; }
.pt-rs-libro li.bien { border-color: #8fb04a; } .pt-rs-libro li.bien b { color: #b6d36a; }
.pt-rs-libro li.mal { border-color: #d6483a; } .pt-rs-libro li.mal b { color: #ff8a70; }
.pt-ep-bat-cuerpo p, .pt-ep-bat-tit, .pt-ep-bat-tit span { color: #2e2214; }
.pt-gu-reglas { margin-top: 6px; font-size: 14px; line-height: 1.3; }
@media (orientation: landscape) and (max-height: 520px) {
  .pt-rs-jarras { grid-template-columns: repeat(2, 1fr); gap: 2px 6px; } .pt-rs-j:nth-child(3), .pt-rs-j:nth-child(4) { grid-column: auto; }
  .pt-rs-j { justify-content: flex-start; padding-left: 12px; }
  .pt-rs-libro { margin: 2px 8px 4px; padding: 4px 6px; font-size: 13px; gap: 1px; }
  .pt-rs-sello em { font-size: 13px; max-width: 250px; }
  .pt-pa-hoja.casa .pt-pa-resp { position: sticky; bottom: 0; z-index: 2; margin-top: 6px; padding: 6px 0 2px; background: #1b1210; box-shadow: 0 -8px 8px -4px #1b1210; }
  .pt-pa-hoja.casa .pt-pa-caja { padding-bottom: 8px; } .pt-pa-hoja.casa .pt-pa-bloque { padding: 5px 8px; }
  .pt-pa-hoja.casa .pt-pa-bt { min-height: 46px; padding-top: 2px; padding-bottom: 2px; }
}`;
  function metePl8e() { const d = root.document; if (d && !d.getElementById('pt-pl8e-css')) { const st = d.createElement('style'); st.id = 'pt-pl8e-css'; st.textContent = CSS_PL8E; d.head.appendChild(st); } }
  function construyeEp() {
    metePl8e(); const d = root.document, el = d.createElement('div'); el.id = 'pt-raiz'; el.className = 'pt-ep'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Politeia: una época');
    el.innerHTML = ARTE().DEFS + '<div class="pt-pa" id="pt-pa"><div class="pt-pa-mapa"><img class="pt-pa-fondo" src="' + RUTA + 'escena-ciudad.webp" alt="La ciudad de Atenas" draggable="false"><div class="pt-pa-velo"></div><div id="pt-pa-barra" class="pt-pa-barra"></div><div id="pt-pa-pins" class="pt-pa-pins"></div></div>'
      + '<div class="pt-pa-lado"><div id="pt-pa-pie" class="pt-pa-pie"></div><div id="pt-pa-hoja" class="pt-pa-hoja" hidden></div></div>'
      + '<div id="pt-as" class="pt-as" hidden></div><div id="pt-ep-cinta" class="pt-ep-cinta" hidden></div><div id="pt-ep-hoja" class="pt-ep-hoja" hidden></div><div id="pt-ep-res" class="pt-ep-res" hidden></div><div id="pt-ep-fin" class="pt-ep-fin" hidden></div><div id="pt-ep-ayuda" class="pt-ep-hoja pt-ep-ayuda" hidden></div><div id="pt-ep-guia" class="pt-gu" hidden></div></div>';
    return el;
  }
  function pintaEp() {
    const E = UI.P, R0 = EP().resumen(E), cola = UI.cola && UI.cola.length;
    if (UI.fuerzaIni[E.turno] == null) UI.fuerzaIni[E.turno] = R0.suceso.fuerza;
    UI.el.setAttribute('data-mitad', R0.mitad); UI.el.setAttribute('data-fase', E.fase);
    const hj = UI.q('#pt-pa-hoja'), as = UI.q('#pt-as'), v = UI.vista, enAs = !E.fin && (E.fase === 'asamblea' || (E.fase === 'resumen' && R0.medio)); let h = '', cls = 'pt-pa-hoja';
    UI.q('#pt-pa-barra').innerHTML = enAs ? '' : htmlBarraPa(R0, E);
    if (E.fin || enAs) { UI.q('#pt-pa-pins').innerHTML = ''; UI.q('#pt-pa-pie').innerHTML = ''; }
    else if (E.fase === 'paseo') {
      UI.q('#pt-pa-pins').innerHTML = htmlPinsPa(E); UI.q('#pt-pa-pie').innerHTML = htmlPiePa(R0, E);
      if (v && v.t === 'lugar') { h = htmlLugarPa(v.id, R0); cls += ' lugar'; } else if (v && v.t === 'casa') { h = htmlCasaPa(v.id, R0); cls += ' casa'; }
    }
    as.hidden = !enAs; as.className = 'pt-as' + (enAs ? ' ' + E.fase : ''); as.innerHTML = !enAs ? '' : E.fase === 'asamblea' ? htmlAsambleaPa(R0) : htmlResumenPa(R0);
    hj.className = cls; hj.hidden = !h; hj.innerHTML = h ? '<div class="pt-pa-caja">' + h + '</div>' : '';
    const ho = UI.q('#pt-ep-hoja'); if (UI.hoja) { ho.innerHTML = htmlHojaEp(); ho.hidden = !ho.innerHTML; if (ho.hidden) UI.hoja = null; } else ho.hidden = true;
    const rs = UI.q('#pt-ep-res'), f = UI.q('#pt-ep-fin');
    rs.hidden = !cola; rs.innerHTML = cola ? htmlBatallaEp(UI.cola[0]) : '';
    if (E.fin && !cola) { f.hidden = false; f.innerHTML = htmlFinEp(E); } else { f.hidden = true; f.innerHTML = ''; }
  }
  const preDe = E => { const R0 = EP().resumen(E); return { turno: E.turno, anio: R0.anio, mitad: R0.mitad, id: R0.suceso.id, nombre: R0.suceso.nombre, apreto: DAT().EPOCAS.solon.sucesos[R0.suceso.id].apreto, fuerza: R0.suceso.fuerza, g: R0.suceso.g, pl: R0.suceso.pl, conc: R0.concordia, nBat: E.batallas.length }; };
  // Una acción o una respuesta jugada: aviso con lo que cambió y vuelta al mapa
  function jugarEp(id, paga, obj, resp) {
    const E = UI.P, antes = fotoEp(E), frase = EP().jugar(E, id, { paga, obj, resp }); UI.hoja = null;
    if (frase) { UI.vista = null; guardaEpoca(); cintaEp(frase, cintaDeltas(antes, E)); }
    pintaEp();
  }
  function clicEp(e) {
    const t = e.target.closest('button'), E = UI.P;
    if (!t) { if (e.target.id === 'pt-pa-hoja' && UI.vista) { UI.vista = null; pintaEp(); } return; }
    if (t.id === 'pt-salir') return cerrar();
    const x = t.getAttribute('data-ep'); if (!x) return;
    if (x === 'ayuda') return abreAyuda();
    if (x === 'ayuda-cerrar') return cierraAyuda();
    if (x === 'lugar' || x === 'casa') UI.q('#pt-ep-cinta').hidden = true;
    if (x === 'lugar') { UI.vista = { t: 'lugar', id: t.getAttribute('data-id') }; return pintaEp(); }
    if (x === 'casa') { UI.vista = { t: 'casa', id: t.getAttribute('data-id') }; return pintaEp(); }
    if (x === 'volver') { UI.vista = null; return pintaEp(); }
    if (x === 'hacer') {
      const id = t.getAttribute('data-id'), a = EP().acciones(E).find(y => y.id === id); if (!a) return;
      if (a.coste === 0 && !a.objetivos) return jugarEp(id, null, undefined);
      UI.hoja = { id, obj: a.objetivos ? a.objetivos[0] : undefined }; return pintaEp();
    }
    if (x === 'resp') return jugarEp('casa:' + t.getAttribute('data-c'), null, undefined, t.getAttribute('data-r'));
    if (x === 'obj') { UI.hoja.obj = t.getAttribute('data-o'); return pintaEp(); }
    if (x === 'paga') return jugarEp(UI.hoja.id, t.getAttribute('data-p'), UI.hoja.obj);
    if (x === 'cerrar') { UI.hoja = null; return pintaEp(); }
    if (x === 'pasar') { UI.vista = null; UI.hoja = null; UI.q('#pt-ep-cinta').hidden = true; EP().pasar(E); guardaEpoca(); return pintaEp(); }
    if (x === 'convencer') { const f = EP().jugar(E, 'convencer:' + t.getAttribute('data-g'), {}); if (f) guardaEpoca(); return pintaEp(); }
    if (x === 'votar') { const pre = preDe(E); UI.q('#pt-ep-cinta').hidden = true; EP().pasar(E); guardaEpoca(); UI.cola = colaEp(E, pre); return pintaEp(); }
    if (x === 'seguir') { UI.cola.shift(); return pintaEp(); }
    if (x === 'siguiente') { if (E.fase === 'resumen') { EP().pasar(E); guardaEpoca(); } return pintaEp(); }
    if (x === 'guia-saltar') return cierraGuia();
    if (x === 'guia-sig') { UI.guia.i++; return UI.guia.i >= pasosGuia().length ? cierraGuia() : pintaGuia(); }
    if (x === 'guia-ver') { cierraAyuda(); return abreGuia(0); }
    if (x === 'otra') { const sem = Math.floor(Math.random() * 1e6) + 1, al = UI.alSalir; return abrirEpoca({ nueva: true, semilla: sem, alSalir: al }); }
  }
  // ---------- PL7b (2.ª mitad): tarjeta entre turnos, batalla contada y finales ----------
  function leyNecesita() { return 11; }  // PL8b: mayoría de la asamblea de 21 votos
  // Al votar: si hubo batalla de Salamina se cuenta primero; el resumen del medio año sale debajo
  function colaEp(E, pre) { return E.batallas.length > pre.nBat ? [{ tipo: 'bat', b: E.batallas[E.batallas.length - 1] }] : []; }
  function htmlBatallaEp(c) {
    const A = ARTE(), b = c.b, MOT = [['leva', 'Leva', 'leva', '+2'], ['aliados', 'Lazos', 'lazos', '+1'], ['el Gallo', 'Gallo', null, '+1'], ['suerte', 'Suerte', 'suerte', '+1']];
    const mot = MOT.map(m => { const on = (b.por || []).indexOf(m[0]) >= 0; return '<span class="pt-ep-mot' + (on ? ' on' : '') + '" aria-label="' + m[1] + (on ? ' sumó ' + m[3] : ' no sumó') + '">' + (m[2] ? A.epIcono(m[2], 50) : A.casa('gallo', 50)) + (on ? '<i>' + m[3] + '</i>' : '') + '<small>' + m[1] + '</small></span>'; }).join('');
    const SN = { leva: ['leva', 2], aliados: ['lazos', 1], 'el Gallo': ['el Gallo', 1], suerte: ['suerte', 1] }, ps = (b.por || []).map(k => SN[k]).filter(Boolean), base = b.poder - ps.reduce((n, p) => n + p[1], 0);
    const suma = 'Tú: base ' + base + ps.map(p => ' + ' + p[0] + ' ' + p[1]).join('') + ' = ' + b.poder;
    return '<div class="pt-ep-res-caja pt-ep-bat ' + (b.gana ? 'gana' : 'pierde') + '" role="dialog" aria-label="Batalla de Salamina"><div class="pt-ep-bat-img">' + A.escenaBatalla(b.gana) + '<b class="pt-ep-bat-cinta">' + (b.gana ? 'Victoria' : 'Derrota') + '</b></div>'
      + '<div class="pt-ep-bat-cuerpo"><div class="pt-ep-bat-tit"><b>Salamina</b><span>Atenas <u>' + b.poder + '</u> contra Mégara <u>' + b.rival + '</u></span></div><p class="pt-ep-suma">' + suma + ' contra ' + b.rival + ' de Mégara</p><div class="pt-ep-mots">' + mot + '</div>'
      + '<p>' + esc(b.texto) + '</p><p>Solón animó a recuperar la isla con su elegía «Salamina».</p><small>' + esc(b.fuente) + '</small>'
      + '<button type="button" class="pt-ep-seguir" data-ep="seguir">Seguir</button></div></div>';
  }
  function htmlFinEp(E) {
    const A = ARTE(), F = E.fin, R1 = EP().resumen(E), tipo = F.bueno ? 'bueno' : F.malo ? 'malo' : 'neutro', col = tipo === 'malo' ? '#ffb59a' : '#e3a548';
    const med = (id, nom, n) => '<span class="pt-ep-fin-m" aria-label="' + nom + ' ' + n + '">' + A.epMini(id, 34, col) + '<b>' + n + '</b><small>' + nom + '</small></span>';
    return '<div class="pt-ep-fin-lleno ' + tipo + '" role="dialog" aria-label="Final: ' + esc(F.nombre) + '"><div class="pt-ep-fin-vasija" aria-hidden="true">' + A.vasija([], null) + '</div>'
      + '<div class="pt-ep-fin-escena">' + A.escenaFin(F.id) + '</div>'
      + '<div class="pt-ep-fin-panel"><div class="pt-ep-fin-cab">' + A.selloFin(tipo, 54) + '<b class="pt-ep-fin-tit">' + esc(F.nombre) + '</b></div><p class="pt-ep-fin-por">' + esc(R1.porque) + '</p><p class="pt-ep-fin-txt">' + esc(F.texto) + '</p><small class="pt-ep-fin-fuente">' + esc(F.fuente) + '</small>'
      + '<div class="pt-ep-fin-meds">' + med('concordia', 'Concordia', EP().fm(R1.concordia)) + med('bonanza', 'Bonanza', R1.bonanza) + med('lazos', 'Lazos', R1.lazos) + '</div>'
      + '<div class="pt-ep-fin-bot"><button type="button" class="pt-ep-fin-otra" data-ep="otra">Otra partida</button><button type="button" id="pt-salir">Salir</button></div></div></div>';
  }
  // ---------- PL8c: guía corta de 3 bocadillos (la primera vez) y hoja «Cómo se lee» ----------
  const GUIA_CLAVE = 'aqvila-politeia-guia-v2';
  function guiaVista() { try { return root.localStorage.getItem(GUIA_CLAVE) === '1'; } catch (e) { return false; } }
  function guiaMarca() { try { root.localStorage.setItem(GUIA_CLAVE, '1'); } catch (e) { /* se juega igual */ } }
  function pasosGuia() {
    return [
      { sel: ['.pt-pa-jarra:nth-child(1)', '.pt-pa-jarra:nth-child(2)', '.pt-pa-jarra:nth-child(3)'], html: '<p><b>Eres el árbitro de Atenas 5 años.</b> Que la ciudad no se rompa: cuida las tres jarras.</p><p class="pt-gu-reglas">Dura 10 medios años. Si la concordia llega a 0, la ciudad se parte; dos veces y hay guerra civil. Si el pueblo está en 2 o menos dos lluvias seguidas, te destierran.</p>' },
      { sel: ['.pt-pa-pin.casa[data-id="gallo"] .ro'], html: '<p><b>Tienes 3 pasos.</b> Toca una casa o un lugar para ganar votos.</p>' },
      { sel: ['.pt-pa-ir'], html: '<p>Cuando quieras, ve a la asamblea: <b>si gana el Sí, la ciudad mejora.</b></p>' }
    ];
  }
  function abreGuia(i) {
    if (!UI || !UI.ep || !UI.P || !UI.q('#pt-ep-guia')) return;
    UI.ayuda = false; UI.q('#pt-ep-ayuda').hidden = true; UI.hoja = null; UI.q('#pt-ep-hoja').hidden = true;
    if (UI.vista) { UI.vista = null; pintaEp(); }
    UI.guia = { i: i || 0 };
    if (!UI.guiaRe) { UI.guiaRe = () => { clearTimeout(UI.tguia); UI.tguia = setTimeout(pintaGuia, 120); }; root.addEventListener('resize', UI.guiaRe); root.addEventListener('orientationchange', UI.guiaRe); }
    pintaGuia();
  }
  function cierraGuia() {
    if (!UI) return; guiaMarca(); UI.guia = null; clearTimeout(UI.tguia);
    if (UI.guiaRe) { root.removeEventListener('resize', UI.guiaRe); root.removeEventListener('orientationchange', UI.guiaRe); UI.guiaRe = null; }
    const g = UI.q('#pt-ep-guia'); if (g) { g.hidden = true; g.innerHTML = ''; }
  }
  function pintaGuia() {
    if (!UI || !UI.guia) return; const g = UI.q('#pt-ep-guia'); if (!g) return;
    const pasos = pasosGuia(), n = pasos.length, i = Math.min(UI.guia.i, n - 1), p = pasos[i], ult = i === n - 1;
    g.hidden = false; g.innerHTML = '<div class="pt-gu-velo"></div><div class="pt-gu-bub" role="dialog" aria-label="Guía, paso ' + (i + 1) + ' de ' + n + '"><i class="pt-gu-fl"></i><div class="pt-gu-txt">' + p.html + '</div><div class="pt-gu-pie"><span class="pt-gu-pts" aria-label="' + (i + 1) + ' de ' + n + '">' + pasos.map((x, k) => '<u class="' + (k === i ? 'on' : k < i ? 'ya' : '') + '"></u>').join('') + '<small>' + (i + 1) + '/' + n + '</small></span><button type="button" class="pt-gu-sal" data-ep="guia-saltar">Saltar</button><button type="button" class="pt-gu-sig" data-ep="guia-sig">' + (ult ? '¡A jugar!' : 'Siguiente') + '</button></div></div>';
    const H0 = g.getBoundingClientRect(), W = Math.round(H0.width), H = Math.round(H0.height), M = 8, AR = 16;
    const rs = []; let U = null;
    for (const s of p.sel || []) {
      const x = UI.el.querySelector(s); if (!x) continue;
      if (x.closest('.pt-ep-panel')) { try { x.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* nada */ } }
      const r = x.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
      const q = { l: Math.max(2, r.left - H0.left - 4), t: Math.max(2, r.top - H0.top - 3), r: Math.min(W - 2, r.right - H0.left + 4), b: Math.min(H - 2, r.bottom - H0.top + 3) };
      if (q.r <= q.l || q.b <= q.t) continue; rs.push(q);
      U = U ? { l: Math.min(U.l, q.l), t: Math.min(U.t, q.t), r: Math.max(U.r, q.r), b: Math.max(U.b, q.b) } : Object.assign({}, q);
    }
    const hoyos = rs.map(q => '<rect x="' + q.l + '" y="' + q.t + '" width="' + (q.r - q.l) + '" height="' + (q.b - q.t) + '" rx="9" fill="#000"/>').join('');
    g.querySelector('.pt-gu-velo').innerHTML = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><defs><mask id="pt-gu-m"><rect width="' + W + '" height="' + H + '" fill="#fff"/>' + hoyos + '</mask></defs><rect width="' + W + '" height="' + H + '" fill="#0b0605" fill-opacity=".72" mask="url(#pt-gu-m)"/>'
      + rs.map(q => '<rect class="pt-gu-aro" x="' + q.l + '" y="' + q.t + '" width="' + (q.r - q.l) + '" height="' + (q.b - q.t) + '" rx="9" fill="none" stroke="#ffd27a" stroke-width="3"/>').join('') + '</svg>';
    const b = g.querySelector('.pt-gu-bub'), fl = b.querySelector('.pt-gu-fl'), bw = b.offsetWidth, bh = b.offsetHeight;
    const cl = (v, a, z) => Math.max(a, Math.min(z, v));
    let L, T, lado = '';
    if (!U) { L = (W - bw) / 2; T = (H - bh) / 2; }
    else {
      const cx = (U.l + U.r) / 2, cy = (U.t + U.b) / 2;
      const ab = { k: 'ab', T: U.b + AR, L: cl(cx - bw / 2, M, W - M - bw), ok: U.b + AR + bh <= H - M }, ar = { k: 'ar', T: U.t - AR - bh, L: cl(cx - bw / 2, M, W - M - bw), ok: U.t - AR - bh >= M };
      const iz = { k: 'iz', L: U.l - AR - bw, T: cl(cy - bh / 2, M, H - M - bh), ok: U.l - AR - bw >= M }, de = { k: 'de', L: U.r + AR, T: cl(cy - bh / 2, M, H - M - bh), ok: U.r + AR + bw <= W - M };
      const orden = cy < H / 2 ? [ab, ar, de, iz] : [ar, ab, iz, de];
      const el = orden.find(o => o.ok);
      if (el) { L = el.L; T = el.T; lado = el.k; if (lado === 'ab') fl.style.left = cl(cx - L - 9, 14, bw - 32) + 'px'; else if (lado === 'ar') fl.style.left = cl(cx - L - 9, 14, bw - 32) + 'px'; else fl.style.top = cl(cy - T - 9, 14, bh - 32) + 'px'; }
      else { L = cl(cx - bw / 2, M, W - M - bw); T = cl(U.t > H - U.b ? M : H - M - bh, M, H - M - bh); }
    }
    b.style.left = Math.round(L) + 'px'; b.style.top = Math.round(T) + 'px'; b.className = 'pt-gu-bub' + (lado ? ' l-' + lado : ' l-no');
    const sig = g.querySelector('.pt-gu-sig'); if (sig && sig.focus) { try { sig.focus({ preventScroll: true }); } catch (e) { /* nada */ } }
  }
  // Hoja «Cómo se lee»: cada fila = dibujo + palabra + media línea
  function htmlAyudaEp() {
    const A = ARTE(), f = (ic, pal, txt) => '<p class="pt-ay-f"><span class="pt-ay-i">' + ic + '</span><span><b>' + pal + '</b> · ' + txt + '</span></p>', m = (id, t, c) => A.epMini(id, t || 26, c);
    return '<div class="pt-ep-hoja-caja pt-ay" role="dialog" aria-label="Cómo se lee"><div class="pt-ep-hoja-cab"><b>Cómo se lee</b><span>Qué es cada dibujo</span><button type="button" class="pt-ep-x" data-ep="ayuda-cerrar">Cerrar</button></div>'
      + (UI.P && UI.P.fase === 'paseo' ? '<button type="button" class="pt-ay-guia" data-ep="guia-ver">Ver la guía otra vez</button>' : '')
      + '<h3>La barra</h3>'
      + f(m('concordia'), 'Concordia', 'columnas en pie. Si llega a 0, la ciudad se parte.') + f(m('bonanza'), 'Bonanza', 'la riqueza de la ciudad.') + f(m('lazos'), 'Lazos', 'amigos fuera de Atenas.')
      + f(m('pueblo'), 'Pueblo', 'su ánimo, de 0 a 8.') + f(A.mini('plata', 26), 'Plata', 'con ella pagas las cartas.') + f(A.mini('pasos', 26), 'Pasos', 'cartas que aún puedes jugar.')
      + f(m('sol') + m('lluvia'), 'Sol y lluvia', 'el medio año que corre.') + f(A.vasita('#f4e7c8', 17), 'Vasijas', 'los medios años: iluminadas, ya pasaron.')
      + '<h3>La crisis</h3>' + f(A.llamas(2, 2, 20), 'Llamas', 'cada una quita concordia al acabar el medio año.') + f(A.epIcono('hambre', 38), 'Crisis', 'hambre, deudas, peste, guerra o bandos.')
      + '<h3>Las casas</h3>' + f(A.cara('bien', 28), 'Bien', 'te mira con buen trato.') + f(A.cara('serio', 28), 'Regular', 'ni te ayuda ni te estorba.') + f(A.cara('mal', 28), 'Mal', 'te estorba y puede armarse.')
      + f(m('guardia', 26, '#ffb59a'), 'Lanza', 'casa armada: quita concordia.') + f(A.epIcono('nopagar', 38), 'Deseo', 'lo que quiere; si se lo das, +1 trato.')
      + '<h3>Los lugares</h3>' + f(A.mini('plata', 26), 'Coste', 'en plata. Tocas el lugar, eliges y decides quién paga.')
      + f(m('hambre', 26, '#ffb59a'), 'Llamas −', 'baja la fuerza de la crisis.') + f(m('concordia'), 'Concordia', 'sube las columnas.') + f(m('bonanza'), 'Bonanza', 'más riqueza.') + f(m('lazos'), 'Lazos', 'más amigos fuera.')
      + f(m('pueblo'), 'Pueblo', 'sube o baja su ánimo.') + f(m('guerra'), 'Salamina', 'suma para la batalla contra Mégara.') + f(A.cara('bien', 28), 'Trato', 'cambia cómo te mira una casa.')
      + '<h3>El final</h3><p class="pt-ay-fin">No se gana: llegas al medio año 10 sin que la ciudad se rompa.</p>'
      + '</div>';
  }
  function abreAyuda() { UI.ayuda = true; const h = UI.q('#pt-ep-ayuda'); h.innerHTML = htmlAyudaEp(); h.hidden = false; const c = h.querySelector('.pt-ep-hoja-caja'); if (c) c.scrollTop = 0; }
  function cierraAyuda() { UI.ayuda = false; const h = UI.q('#pt-ep-ayuda'); h.hidden = true; h.innerHTML = ''; }
  function abrirEpoca(op) {
    op = op || {}; if (!root.POLITEIA || !root.POLITEIA.epoca) throw new Error('Falta js/politeia.js (epoca)'); if (!root.POLITEIA_ARTE) throw new Error('Falta js/politeia-arte.js'); cerrar(true);
    const guardada = op.semilla == null && !op.nueva ? leeEpoca() : null;
    const E = guardada || EP().nueva({ epoca: 'solon', semilla: op.semilla == null ? (Math.floor(Math.random() * 1e6) + 1) : op.semilla });
    const el = construyeEp(); root.document.body.appendChild(el);
    UI = { el, P: E, ep: true, polis: 'atenas', alSalir: op.alSalir, hoja: null, vista: null, sucAbierto: false, fuerzaIni: {}, cola: [], ley: null, q: s => el.querySelector(s) };
    el.addEventListener('click', clicEp); pintaEp(); guardaEpoca();
    if (!guiaVista() && E.fase === 'paseo' && !E.fin) abreGuia(0);   // PL8c: la primera vez, tres bocadillos
    return el;
  }
  // Elección al abrir sin partida a medias: dos tarjetas pintadas
  function abrirEleccion(op) {
    cerrar(true); const d = root.document, el = d.createElement('div'); el.id = 'pt-raiz'; el.className = 'pt-ep pt-ep-elige'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Politeia: elige modo');
    const A = ARTE();
    el.innerHTML = A.DEFS + '<div class="pt-ep-elige-cab"><b>Politeia</b><button type="button" id="pt-salir">Salir</button></div><div class="pt-ep-tarjetas">'
      + '<button type="button" class="pt-ep-tarj grande" data-ep="modo-epoca" style="--img:url(../' + RUTA + 'escena-ciudad.webp)"><span class="pt-ep-tarj-ico">' + A.epIcono('deudas', 46) + A.epIcono('ley', 46) + A.epIcono('paz', 46) + '</span><b>Una época</b><small>Atenas de Solón, 594–589 a.C.</small></button>'
      + '<button type="button" class="pt-ep-tarj" data-ep="modo-anio" style="--img:url(../' + RUTA + 'escena-agora.webp)"><span class="pt-ep-tarj-ico">' + A.epIcono('vasija', 40) + '</span><b>Un año suelto</b><small>Un año de intrigas en la ciudad</small></button></div>';
    root.document.body.appendChild(el);
    UI = { el, ep: true, eleccion: true, alSalir: op.alSalir, q: s => el.querySelector(s) };
    el.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; if (t.id === 'pt-salir') return cerrar();
      const x = t.getAttribute('data-ep'); if (x === 'modo-epoca') return abrirEpoca({ nueva: true, alSalir: op.alSalir }); if (x === 'modo-anio') return abrirAnio(Object.assign({}, op, { anio: true })); });
    return el;
  }
  // ---------- API pública ----------
  // Sin partida a medias y sin semilla fija, primero se elige modo; con semilla (pruebas) o partida del año, entra directo.
  function abrir(op) {
    op = op || {};
    if (!op.anio && !op.epoca && op.semilla == null && !carga(op.polis || 'atenas')) { if (leeEpoca()) return abrirEpoca(op); return abrirEleccion(op); }
    return abrirAnio(op);
  }
  function abrirAnio(op) {
    op = op || {}; if (!root.POLITEIA) throw new Error('Falta js/politeia.js'); if (!root.POLITEIA_ARTE) throw new Error('Falta js/politeia-arte.js'); cerrar(true);
    const d = root.document, polis = op.polis || 'atenas';
    const P = carga(polis) || root.POLITEIA.nueva({ polis, semilla: op.semilla == null ? (Math.floor(Math.random() * 1e6) + 1) : op.semilla });
    const el = construye(); d.body.appendChild(el);
    UI = { el, P, polis, alSalir: op.alSalir, lugar: null, paso: null, msg: '', msgLugar: null, acc: {}, hitos: [], vasOn: false, vasPas: null, vb: {}, estabaDuelo: !!P.duelo, juicioVisto: false, q: s => el.querySelector(s) };
    el.addEventListener('click', clic);
    pintaCifras(); pintaHitos(); UI.acc = accionesPorLugar(); pintaMedallones(); pintaPasar(); pintaFin();
    if (P.duelo) { UI.lugar = 'asamblea'; enfoca('asamblea', true); pintaPergamino(); pintaMedallones(); }
    else if (!P.fin) enfoca(ESTACION_INICIO[Math.min(P.estacion, 3)], false);
    guarda();
    return el;
  }
  function cerrar(silencio) {
    const viejo = root.document.getElementById('pt-raiz'); if (viejo) viejo.remove();
    const u = UI; UI = null; if (u && u.tcinta) clearTimeout(u.tcinta); if (u && u.guiaRe) { clearTimeout(u.tguia); root.removeEventListener('resize', u.guiaRe); root.removeEventListener('orientationchange', u.guiaRe); }
    if (!silencio && u && typeof u.alSalir === 'function') { try { u.alSalir(); } catch (e) { /* nada */ } }
  }
  root.POLITEIA_UI = { abrir, abrirEpoca, cerrar, _estado: () => UI && UI.P };
})(typeof self !== 'undefined' ? self : globalThis);
