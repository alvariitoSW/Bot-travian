/* AQVILA — MN4c · láminas; PN1/PN2 · vistas de partida nueva; MN5b · portada «Cuadro vivo». Script clásico, no toca la lógica del juego.
   - Pone la clase `portada` en <body>. La portada (cuadro de fondo, «Continuar», «Crea tu ciudad», tres losas, pie) la pinta ui.js (showMenu).
   - Encima de ella, sus propias vistas (botones con data-pn; data-act lo atiende ui.js): 'nueva' («Polis griega»: rejilla de 8 polis, mapa de
     Grecia y, mientras tanto, las partidas de Italia), 'polis' (ficha de la polis con «Empezar con…»), 'roma' («Ciudad romana»: Italia,
     partida corta, campaña) y 'campana' (la tarjeta de ui.js de «Vive la historia», con la etiqueta «En pausa»).
     window.PORTADA.vista(v) cambia la vista desde las pruebas.
   - Expone window.LAMINAS, window.laminaHtml(clave) y window.miniEdif(id, nivel) para que ui.js vista Saber, Senado, Tropas, Imperio y las fichas de edificio.
   Imágenes: assets/laminas/ — renders de modelos de 0 A.D. (Wildfire Games, CC BY-SA 3.0), derivados por Proyecto AQVILA. */
(function () {
  'use strict';
  var PIE = 'Render de 0 A.D. · CC BY-SA 3.0', BASE = window.LAMINAS_BASE || 'assets/laminas/';   // la maqueta pone otra ruta
  var EDIF = { aserradero: 1, cantera: 1, mina: 1, granja: 1, viviendas: 1, foro: 1, almacen: 1, mercado: 1, puerto: 1, cuartel: 1, establo: 1, muralla: 1, templo: 1, acueducto: 1, compitum: 1 };
  var L = { saber: { src: BASE + 'saber.webp', pie: PIE }, senado: { src: BASE + 'senado.webp', pie: PIE }, tropas: { src: BASE + 'tropas.webp', pie: PIE }, imperio: { src: BASE + 'imperio.webp', pie: PIE },
    edif: function (id) { return EDIF[id] ? BASE + 'edif/' + id + '.webp' : null; } };
  window.LAMINAS = L;
  window.laminaHtml = function (clave) {
    var l = L[clave]; if (!l || !l.src) return '';
    return '<figure class="as-lamina"><img src="' + l.src + '" alt="" loading="lazy"><figcaption>' + l.pie + '</figcaption></figure>';
  };
  /* miniatura del contrato MN4a (.as-mini); sin modelo propio devuelve '' y ui.js deja su icono de siempre */
  window.miniEdif = function (id, nivel, extra) {
    var s = L.edif(id); if (!s) return '';
    return '<span class="as-mini claro' + (extra ? ' ' + extra : '') + '"><img src="' + s + '" alt="" loading="lazy">' + (nivel ? '<span class="nv">Nv ' + nivel + '</span>' : '') + '</span>';
  };
  /* ===== PN1 · menú de inicio ===== */
  var vista = 'inicio';
  var PAUSA = '<span class="pn-pausa">En pausa</span>';
  function opcion(attrs, t, d, extra) {
    return '<button class="pn-op" ' + attrs + '><span class="pn-opt"><b>' + t + '</b>' + (extra || '') + '</span><small>' + d + '</small></button>';
  }
  // la duración sale de los datos (D.MODOS.corta), la misma que enseña la hoja de la partida corta
  function horasCorta() {
    var D = window.DATA, d = D && D.MODOS && D.MODOS.corta && D.MODOS.corta.duracion;
    return d ? 'De ' + d.horasMin + ' a ' + d.horasMax + ' horas, con final' : 'Unas horas, con final';
  }
  /* ===== PN2 · elegir polis: rejilla de 8 tarjetas y ficha de cada una (datos: D.POLIS; historia: REGISTRO.fichas.polis) ===== */
  var polisSel = null;
  var LUJO_COL = { plata: '#cfd6dd', purpura: '#8b2f7a', ceramica: '#c8643a', caballos: '#8a5a33', anguilas: '#3f7f86', sal: '#eef0ee', lana: '#e6dcc4', bronce: '#b0792e' };
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function POLIS_ORDEN() { var D = window.DATA; return D && D.POLIS_ORDEN ? D.POLIS_ORDEN.filter(function (id) { return D.POLIS[id]; }) : []; }
  function sello(p) { return '<span class="pn-sello" style="--pc:' + esc(p.color) + '" aria-hidden="true">' + esc(p.sello) + '</span>'; }
  function punto(p) { return '<i class="pn-pto" style="background:' + (LUJO_COL[p.lujo] || '#b8862b') + '"></i>'; }
  function tarjetaPolis(id) {
    var p = window.DATA.POLIS[id];
    return '<button class="pn-polis" data-pnpolis="' + id + '" aria-label="' + esc(p.n) + '">' + sello(p) + '<b>' + esc(p.n) + '</b><small>' + esc(p.lema) + '</small>' +
      '<span class="pn-lujo">' + punto(p) + esc(p.lujoN) + '</span></button>';
  }
  function fichaPolis(hay) {
    var D = window.DATA, p = D && D.POLIS[polisSel]; if (!p) { vista = 'nueva'; return cartaPropia(hay); }
    var R = window.REGISTRO, fi = R && R.fichas && R.fichas.polis && R.fichas.polis[polisSel], hi = fi && fi.historia, E = D.BUILD[p.edificio.id], T = D.UNITS[p.tropa.id];
    var lam = window.LAMINAS && window.LAMINAS.edif(p.edificio.id), retr = window.PORTADA_RETRATO ? window.PORTADA_RETRATO(p.tropa.id) : '';
    var lic = '<span class="pn-lic">licencia de juego</span>', bk = D.bienPolis ? D.bienPolis(polisSel) : p.lujo, B = (D.ESPECIAL_GR && D.ESPECIAL_GR[bk]) || (D.ESPECIAL && D.ESPECIAL[bk]);   // PN3e (pase de PN3d): en la portada D.polis aún no está fijada; se lee D.ESPECIAL_GR
    var veta = D.VETAS_HIERRO_GR && D.VETAS_HIERRO_GR.indexOf(polisSel) >= 0;   // PN3e: Calcis tiene veta de hierro
    return '<div class="mct"><p class="ro-rubrica">Tu polis</p><button class="mvolver" data-pn="nueva">Volver</button></div>' +
      '<div class="pn-cab">' + sello(p) + '<div><p class="pn-nom">' + esc(p.n) + '</p><p class="pn-lema">' + esc(p.lema) + '</p></div></div>' +
      '<div class="pn-imgs">' + (lam ? '<figure class="pn-fig"><img src="' + lam + '" alt="" loading="lazy"><figcaption>' + esc(p.edificio.n) + ' · Render de 0 A.D. · CC BY-SA 3.0</figcaption></figure>' : '') +
      (retr ? '<figure class="pn-ret"><img src="' + retr + '" alt=""><figcaption>' + esc(p.tropa.n) + '</figcaption></figure>' : '') + '</div>' +
      '<dl class="pn-ds">' +
      '<dt>Rasgo ' + lic + '</dt><dd><b>' + esc(p.rasgo.n) + '.</b> ' + esc(p.rasgo.d) + '</dd>' +
      '<dt>Edificio propio ' + lic + '</dt><dd><b>' + esc(p.edificio.n) + '.</b> ' + esc(p.edificio.d) + ' Empieza un nivel más alto (' + esc(E ? E.n : p.edificio.id) + ').' + (veta ? ' Tu polis tiene veta de hierro: sus minas lo producen.' : '') + '</dd>' +
      '<dt>Tropa propia ' + lic + '</dt><dd><b>' + esc(p.tropa.n) + '.</b> ' + esc(p.tropa.d) + (T ? ' Es un tipo de ' + esc(T.n.toLowerCase()) + '.' : '') + ' Empiezas con ' + Object.keys(p.leva).map(function (k) { return p.leva[k] + ' ' + (D.UNITS[k] ? D.UNITS[k].n.toLowerCase() : k); }).join(' y ') + '.</dd>' +
      '<dt>Lujo</dt><dd>' + punto(p) + '<b>' + esc(p.lujoN) + '</b>, de ' + esc(p.lujoDe) + '.' + (B ? ' Bien especial ' + lic + ': ' + esc(B.d) : '') + '</dd>' +
      (hi && hi.texto ? '<dt>Historia</dt><dd>' + esc(hi.texto) + '</dd>' : '') + '</dl>' +
      '<p class="pn-aviso">Tu comarca en Grecia llega en la próxima versión; de momento tu polis se juega sobre el mapa de Italia.</p>' +
      (hay ? '<p class="pn-aviso pn-aviso2">Ya tienes una partida guardada: empezar otra la reemplaza.</p>' : '') +
      '<button class="btn ro-sello mcont pn-emp" data-act="newpolis" data-v="' + polisSel + '"><span class="msello"></span>Empezar con ' + esc(p.n) + '</button>' +
      '<button class="btn pn-volver" data-pn="nueva">Volver</button>';
  }
  // la campaña Roma contra Cartago la pinta ui.js (data-act="mpanel"); data-pncamp la marca para las pruebas
  function opCampana() { return opcion('data-act="mpanel" data-v="nueva" data-pncamp="1"', 'Campaña Roma contra Cartago', 'De 280 a 146 a.C. Se puede jugar, pero no recibe mejoras.', PAUSA); }
  function cartaPropia(hay) {
    if (vista === 'polis') return fichaPolis(hay);
    if (vista === 'roma') return '<div class="mct"><p class="ro-rubrica">Ciudad romana</p><button class="mvolver" data-pn="inicio">Volver</button></div>' +
      '<p class="pn-gt pn-elige">Elige cómo jugar</p><div class="pn-ops">' +
      opcion('data-act="newregion" data-v="italia"', 'Tu ciudad en Italia', 'Roma y el mapa de Italia, sin prisa') +
      opcion('data-act="hoja" data-v="corta"', 'Partida corta', horasCorta()) + opCampana() + '</div>' +
      (hay ? '<p class="pn-aviso pn-aviso2">Ya tienes una partida guardada: empezar otra la reemplaza.</p>' : '');
    return '<div class="mct"><p class="ro-rubrica">Polis griega</p><button class="mvolver" data-pn="inicio">Volver</button></div>' +
      '<p class="pn-gt pn-elige">Elige tu polis</p><div class="pn-rejilla">' + POLIS_ORDEN().map(tarjetaPolis).join('') + '</div>' +
      '<div class="pn-ops">' + opcion('data-pnmapa="1"', 'Ver el mapa de Grecia', 'Ya se puede mirar: amplía con dos dedos, de Grecia entera a las calles de cada polis') + '</div>' +
      '<p class="pn-mient">Mientras tanto, puedes jugar:</p><div class="pn-ops">' +
      opcion('data-act="hoja" data-v="corta"', 'Jugar en Italia · partida corta', horasCorta()) +
      opcion('data-act="newregion" data-v="italia"', 'Jugar la Región de Italia', 'Campaña solo en el mapa de Italia') + opCampana() + '</div>';
  }
  /* MN5b: la portada «Cuadro vivo» la pinta ui.js (.pa-home). Aquí, encima: 'nueva' (Polis griega), 'polis' (su ficha) y 'roma' (Ciudad romana);
     'campana' es la tarjeta de ui.js para «Vive la historia» (Roma contra Cartago), con su sello «En pausa». */
  var SUB = { nueva: 'Grecia · elige tu polis', polis: 'Grecia · elige tu polis', roma: 'Roma · elige cómo jugar' };
  function decora(m) {
    if (m.hidden) { vista = 'inicio'; return; }
    var home = m.querySelector('.pa-home'), nuevaUi = m.querySelector('section.mnueva');
    if (!home && !nuevaUi) return;
    if (nuevaUi) vista = 'campana'; else if (vista === 'campana') vista = 'inicio';
    var sub = m.querySelector('.mtop .sub'), tx = SUB[vista] || 'Vida en la Antigüedad'; if (sub && sub.textContent !== tx) sub.textContent = tx;
    var hay = !!m.querySelector('[data-act="continue"]') || (window.Game && window.Game.hasSave && window.Game.hasSave());
    var propia = m.querySelector('section.pn-propia'), quiere = !!home && (vista === 'nueva' || vista === 'polis' || vista === 'roma'), clave = vista + (vista === 'polis' ? polisSel : '') + (hay ? '+' : '-');
    if (home) home.classList.toggle('pn-oculta', quiere);
    var pie = m.querySelectorAll('.pa-avance, .pa-pie'); for (var i = 0; i < pie.length; i++) pie[i].classList.toggle('pn-oculta', quiere || vista === 'campana');
    if (!quiere) { if (propia) propia.remove(); }
    else if (!propia || propia.getAttribute('data-k') !== clave) {
      if (!propia) { propia = document.createElement('section'); home.parentNode.insertBefore(propia, home.nextSibling); }
      propia.className = 'mcarta ro-papiro pn-carta pn-propia pn-nueva'; propia.setAttribute('data-k', clave);
      propia.innerHTML = cartaPropia(hay);
    }
    if (vista === 'campana') {
      var rub = nuevaUi.querySelector('.mct .ro-rubrica');
      if (rub && !rub.querySelector('.pn-pausa')) rub.insertAdjacentHTML('beforeend', ' ' + PAUSA);
    }
  }
  function ponVista(v, m) { vista = v; decora(m); m.scrollTop = 0; }
  function arranca() {
    document.body.classList.add('portada');
    var m = document.getElementById('menu'); if (!m) return;
    // decora() es idempotente: lo que cambian no vuelve a pedir cambios
    var ob = new MutationObserver(function () { decora(m); });
    ob.observe(m, { childList: true, attributes: true, attributeFilter: ['hidden'] }); decora(m);
    // en captura, antes que el clic global de ui.js: así la vista ya está puesta cuando ui.js repinta
    document.addEventListener('click', function (e) {
      /* AM2: el mapa vivo de Grecia se abre a pantalla completa encima del menú (módulo aparte, se carga al pedirlo) */
      var gm = e.target.closest && e.target.closest('#menu [data-pnmapa]');
      if (gm) { if (!gm.disabled) { gm.disabled = true; import(new URL('js/gfx/mapa-grecia-pantalla.js', document.baseURI).href).then(function (x) { return x.abrirMapaGrecia(); }).catch(function (err) { console.error(err); }).then(function () { gm.disabled = false; }); } return; }
      var tp = e.target.closest && e.target.closest('#menu [data-pnpolis]');
      if (tp) { polisSel = tp.getAttribute('data-pnpolis'); ponVista('polis', m); return; }
      var t = e.target.closest && e.target.closest('#menu [data-pn], #menu [data-act="mpanel"]'); if (!t) return;
      var pn = t.getAttribute('data-pn');
      if (pn) { ponVista(pn, m); return; }
      vista = t.getAttribute('data-v') === 'nueva' ? 'campana' : 'inicio';   // «Vive la historia» abre la campaña; su «Volver» vuelve a la portada
    }, true);
    window.PORTADA = { vista: function (v, id) { if (id) polisSel = id; ponVista(v, m); }, actual: function () { return vista; } };
  }
  if (document.body) arranca(); else document.addEventListener('DOMContentLoaded', arranca);
})();
