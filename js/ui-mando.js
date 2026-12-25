/* AQVILA — CG4 (A1): la pantalla de MANDO EN VIVO. Dibuja y dirige la batalla del simulador js/simulador.js (global Simulador).
   La usan las Escaramuzas y, desde CG4b, la campaña (por la hoja de js/ui-batalla-rapida.js). cfg.guardar(S), si está, guarda a mitad.
   Uso: UIMando.abrir(cfg, alTerminar).
     cfg = { S } (un estado ya creado, p. ej. con manípulos a mano: CG5) o { semilla, ejercitos } (o { semilla, manipulos });
     cfg.campo: llano, colina, bosque, mixto o rio (solo paisaje). cfg.pueblo (o cfg.ejercitos.pueblo): el pueblo de tu bando (roma, cartago, epiro, macedonia, galos, iberos); decide en qué lengua gritan los tuyos (SON5). alTerminar(r) recibe Simulador.resumen(S) (r.estado.resultado = {como, motivo, t, bajas, inicial}).
   Cómo se juega: arrastrar en vacío mueve la cámara; pellizcar acerca y aleja. Tocar un manípulo tuyo lo elige (con «Varios», cada toque
   suma o quita); tocar el suelo vacío suelta la elección. Arrastrar DESDE un elegido lo manda allí (mirando hacia donde arrastras;
   si arrastras hacia atrás, retroceden mirando al enemigo). Tocar un enemigo con tropa elegida: cargar contra él. Botones abajo.
   Piezas que vinieron de la pantalla vieja de la campaña (ui-guerra.js, retirada en CG4b): la escena three.js, la carga de los soldados nuevos
   (js/gfx/soldado.js y la tabla NUEVO), los niveles de detalle, el instanciado, los velos de carga y fin. La luz y el suelo están en
   js/gfx/campo-mando.js (un solo sitio: los cambia la pieza A2).
   Arte de 0 A.D. (Wildfire Games, CC BY-SA 3.0); soldados nuevos: MakeHuman y Quaternius (CC0 1.0), ver js/gfx/soldado.js. */
(function (root) {
  'use strict';
  let activa = null;
  const CRED = 'Soldados y texturas de 0 A.D. (Wildfire Games, CC BY-SA 3.0). Soldados nuevos: cuerpo de MakeHuman y movimientos de Quaternius (CC0). Suelo y cielo: fotos de Poly Haven (CC0)';
  const HTML = `
<canvas id="mn-lienzo"></canvas>
<div id="mn-capa"></div>
<div id="mn-hud">
  <div id="mn-arriba">
    <div id="mn-desp" hidden>
      <p>Despliegue <small>Coloca tus tropas en la zona roja</small></p>
      <div class="mn-desp-g"><button type="button" data-pl="inicial">Restablecer</button><button type="button" data-pl="linea">Línea única</button><button type="button" data-pl="alas">Alas fuertes</button></div>
      <button id="mn-mezclar" type="button">Organizar ejército</button>
      <button id="mn-desp-go" class="gordo" type="button" aria-keyshortcuts="Enter" title="Empezar la batalla (Enter)">Al combate <kbd>↵</kbd></button>
    </div>
    <button id="mn-pausa" class="mn-b1" type="button">Pausa</button>
    <div id="mn-vel"><button type="button" data-v="1" class="on">×1</button><button type="button" data-v="2">×2</button><button type="button" data-v="4">×4</button></div>
    <span id="mn-reloj">0:00</span>
    <span id="mn-enpausa" hidden>En pausa: puedes dar órdenes</span>
    <button id="mn-subir" class="mn-b1" type="button" hidden>Subir a la colina</button>
    <button id="mn-augurio" class="mn-b1 mn-dios" type="button" data-decision="augurio" title="Una vez, antes del choque: los tuyos se animan">Augurio</button>
    <button id="mn-devotio" class="mn-b1 mn-dios" type="button" data-decision="devotio" title="Una vez: tu general se sacrifica; el enemigo vacila y los tuyos se crecen">Devotio</button>
    <button id="mn-retirar" class="mn-b1" type="button">Retirarse</button>
  </div>
  <div id="mn-vista">
    <canvas id="mn-mapa" width="220" height="146" aria-label="Minimapa: toca para llevar allí la vista"></canvas>
    <div id="mn-altura" role="group" aria-label="Altura de la cámara">
      <button type="button" data-altura="KeyQ" aria-keyshortcuts="Q" aria-label="Subir cámara" title="Subir cámara (Q)"><kbd>Q</kbd> ↑</button>
      <button type="button" data-altura="KeyE" aria-keyshortcuts="E" aria-label="Bajar cámara" title="Bajar cámara (E)"><kbd>E</kbd> ↓</button>
    </div>
    <button id="mn-choque" type="button" aria-keyshortcuts="V" hidden>Primera fila · V</button>
  </div>
  <div id="mn-cinta"></div>
  <section id="mn-frente" aria-label="Parte del frente" hidden>
    <button id="mn-fuerzas" type="button" aria-controls="mn-sectores" aria-expanded="false" title="Parte del frente (P)">
      <span><b></b><small>Frente</small><b></b></span><i><u></u></i>
    </button>
    <button id="mn-tecnica" type="button" title="Habilidad de la selección (F)" hidden></button>
    <div id="mn-sectores" hidden>
      <p>En pie · Moral</p>
      <button type="button" data-sector="0"></button>
      <button type="button" data-sector="1"></button>
      <button type="button" data-sector="2"></button>
      <button type="button" data-sector="3" hidden></button>
      <button type="button" id="mn-auxilio">Acudir al peligro</button>
      <button type="button" id="mn-avanzada">Ver la primera fila</button>
      <button type="button" id="mn-panorama">Ver ambos ejércitos</button>
      <button type="button" id="mn-ocultar">Ocultar mandos</button>
    </div>
  </section>
  <button type="button" id="mn-mostrar" aria-label="Mostrar mandos" title="Mostrar mandos (H)">◉</button>
  <div id="mn-aviso" hidden></div>
  <div id="mn-golpe" aria-hidden="true"></div>
  <div id="mn-despues" hidden></div>
  <div id="mn-abajo">
    <div id="mn-ficha"><div id="mn-ficha-t"></div><div id="mn-ficha-b"><button id="mn-varios" class="mn-t" type="button" aria-pressed="false">Varios</button></div></div>
    <div id="mn-centro">
      <div id="mn-formas" hidden></div>
      <div id="mn-ordenes" class="barra6"></div>
      <div id="mn-tropas" aria-label="Tus manípulos"></div>
    </div>
    <div id="mn-duelo" hidden><p id="mn-duelo-t">Eres el soldado del centro de la primera fila</p>
      <button type="button" data-duelo="alto" title="Lanzada a la cara (tecla 1): hace daño, pero te deja abierto un momento"><svg viewBox="0 0 32 32"><path d="M6 26 L24 8 M18 8 h6 v6"/></svg><b>Alto</b><kbd>1</kbd></button>
      <button type="button" data-duelo="bajo" title="Lanzada a las piernas (tecla 2): pasa bajo su escudo"><svg viewBox="0 0 32 32"><path d="M6 8 L24 24 M18 24 h6 v-6"/></svg><b>Bajo</b><kbd>2</kbd></button>
      <button type="button" data-duelo="escudo" title="Cubrirte con el escudo (tecla 3): paras su golpe y quedas listo para devolverlo"><svg viewBox="0 0 32 32"><path d="M16 4 L26 8 V16 C26 22 21 26 16 28 C11 26 6 22 6 16 V8 Z"/></svg><b>Escudo</b><kbd>3</kbd></button>
      <button type="button" data-duelo="empuja" title="Empujón con el escudo (tecla 4): lo desequilibra y corta su golpe"><svg viewBox="0 0 32 32"><path d="M6 9 L14 16 L6 23 M16 9 L24 16 L16 23"/></svg><b>Empujar</b><kbd>4</kbd></button>
    </div>
  </div>
  <div id="mn-salir" class="velo" hidden>
    <h1>¿Retirarse?</h1>
    <p>La legión sale del campo en orden. La batalla se da por perdida.</p>
    <div class="fila"><button class="gordo b" id="mn-salir-no" type="button">Seguir luchando</button><button class="gordo" id="mn-salir-si" type="button">Sí, retirarse</button></div>
  </div>
  <div id="mn-fin" class="velo" hidden>
    <h1 id="mn-fin-t"></h1>
    <p id="mn-fin-p"></p>
    <div class="cifras" id="mn-fin-c"></div>
    <div class="fila"><button class="gordo" id="mn-seguir" type="button">Ver el resultado</button></div>
    <div class="creditos">${CRED}</div>
  </div>
  <div id="mn-carga" class="velo"><h1>AQVILA</h1><p id="mn-carga-p">Formando los manípulos…</p><div class="fila" id="mn-carga-s" hidden><button class="gordo b" id="mn-carga-no" type="button">Volver</button></div><div class="creditos">${CRED}</div></div>
</div>
<style>
/* UNA-3: el rótulo de moral bajo cada estandarte, y el menú «Después…» */
#mn .mn-e s.mot{position:absolute;left:50%;top:calc(100% + 2px);transform:translateX(-50%);text-decoration:none;white-space:nowrap;font-size:10.5px;line-height:1.25;font-weight:700;color:#f6eedc;background:rgba(14,11,8,.82);padding:1px 5px;border-radius:4px;pointer-events:none}
#mn .mn-e s.mot:empty{display:none}
#mn .mn-e s.mot.mal{color:#ffb4a6}
#mn .mn-e s.mot.huye{color:#fff;background:#9b2a1f}
#mn .mn-e s.mot.rehecho{color:#d8f0c0}
#mn .mn-e.roto.mio{opacity:.9}
#mn-despues{position:absolute;z-index:6;display:flex;flex-direction:column;gap:5px;padding:7px;border-radius:12px;background:rgba(20,16,11,.93);border:1.5px solid var(--oro,#e3b54a);width:236px}
#mn-despues h2{margin:0 0 2px;font-size:13px;color:var(--oro,#e3b54a)}
#mn-despues button{min-height:44px;text-align:left;padding:4px 10px;border-radius:9px;background:rgba(255,255,255,.07);border:1.5px solid rgba(255,255,255,.22);color:#f6eedc;font-weight:700;font-size:13.5px}
#mn-despues button small{display:block;font-weight:400;font-size:11px;opacity:.8}
#mn-despues button.b{background:none;border-style:dashed}
</style>`;

  function cerrar() { if (activa) { const a = activa; activa = null; try { a.cerrar(); } catch (e) { /* ya cerrada */ } if (a.el) a.el.remove(); } }

  async function abrir(cfg, alTerminar) {
    cerrar(); cfg = cfg || {};
    const Sim = root.Simulador;
    const S = cfg.S || Sim.crear({ semilla: cfg.semilla, ejercitos: cfg.ejercitos, manipulos: cfg.manipulos, escenario:cfg.escenario, tacticas: cfg.tacticas !== false });
    const el = document.createElement('div'); el.id = 'mn'; el.innerHTML = HTML; document.body.appendChild(el);
    const a = activa = { el, cerrar: () => {} };
    const $ = id => el.querySelector('#mn-' + id);
    if(S.escenario==='heraclea'){
      $('vel').insertAdjacentHTML('afterbegin','<button type="button" data-v="0.5" title="Cámara lenta">×½</button>');
      $('desp').querySelector('p').innerHTML='Heraclea <small>Siris · 280 a. C. · '+(cfg.ejercitos?.pueblo==='epiro'?'Pirro':'Roma')+'</small>';
    }
    const sale = () => { if (activa !== a) return; cerrar(); if (alTerminar) alTerminar(Sim.resumen(S)); };   // mientras carga: cuenta como retirada
    $('carga-no').addEventListener('click', sale); $('retirar').addEventListener('click', sale);
    window.__mn = { lista: false, cerrado: false, S };
    try {
      const [M, U, Gr, St, C, FB, MV, RO, LU] = await Promise.all([import('./gfx/models.js'), import('./gfx/units.js'), import('./gfx/ground.js'), import('./gfx/statics.js'), import('./gfx/campo-mando.js'), import('./fisica-batalla.js').catch(() => null), import('./mando-varios.js'), import('../gobierno/maquetas/bloque/rotulos.js').catch(() => null), import(/[?&](duelo=botones|lucha=1)/.test(location.search) ? './gfx/lucha.js' : './gfx/lucha-parejas.js').catch(() => null)]);   /* FI4: la física de las figuras. BT1: la barra común y las etiquetas que no se pisan */
      if (activa !== a) return;
      const fin = r => { if (activa === a) { activa = null; el.remove(); } if (alTerminar) alTerminar(r); };
      $('retirar').removeEventListener('click', sale);
      const [{leerFrente},cercano,{organizar}]=await Promise.all([
        import('./batalla/frente.js'),import('./batalla/campana.js'),import('./batalla/ejercito.js')
      ]);
      if(activa!==a)return;
      cercano.iniciar(S,Sim);
      const P = pantalla({ M, U, Gr, St, C, FB, MV, RO, LU, leerFrente, cercano, organizar }, el, $, cfg, S, fin); a.cerrar = P.cerrarTodo;
    } catch (e) { console.error(e); const p = $('carga-p'); if (p) p.textContent = 'No se ha podido cargar la batalla.'; const s = $('carga-s'); if (s) s.hidden = false; }
    return el;
  }

  function pantalla(mods, el, $, cfg, S, alTerminar) {
    const { M, U, Gr, St, C } = mods, Sim = root.Simulador;
    const { THREE } = M, { preload, getUnit, unitMaterialReal, instancedGeometry, frameOf, frameOnce, UNIT_SCALE } = U;
    /* CG4b: el rival lleva el color de su bando (cfg.col, el de la campaña o de Escaramuzas); si no viene o se confunde con el rojo
       de Roma, el morado de siempre */
    const rivalDe = col => { try { if (!col) return null; const c = new THREE.Color(col), h = {}; c.getHSL(h); const dh = Math.min(h.h, 1 - h.h) * 360;
      return dh < 30 && h.s > 0.35 ? null : '#' + c.getHexString(); } catch (e) { return null; } };
    const COLOR = ['#b3261e', rivalDe(cfg.col) || '#5b3a8c'];
    { const c = new THREE.Color(COLOR[1]); el.style.setProperty('--mn-rival', '#' + c.clone().lerp(new THREE.Color('#ffffff'), 0.25).getHexString()); }
    /* el soldado nuevo (js/gfx/soldado.js) para estas tropas; las demás (a caballo, elefantes), con 0 A.D. */
    const NUEVO = { hastati: 'hastatus', principes: 'hastatus', vigiles: 'hastatus', galos: 'galo', libios: 'hastatus:libio', triarii: 'triario', velites: 'velite', milicia: 'velite:milicia', honderos: 'hondero', peltastas: 'peltasta', hoplitas: 'hoplita:griego', sagrada: 'hoplita:sagrada', falange: 'falangita', iberos: 'ibero' };
    const UMBRAL_N = [200, 90, 42];      /* alto en pantalla (px CSS) desde el que toca el nivel 0, 1 y 2; por debajo, el 3 */
    const TOPE_N = [40, 150];            /* como mucho, tantas figuras en el nivel 0 y en el 1 (las más cercanas): presupuesto de triángulos */
    const MAXF = +((/[?&]figuras=(\d+)/.exec(root.location ? root.location.search : '') || [])[1]) || 1200;   /* figuras por batalla como mucho (una figura vale por varios hombres); BT4: ?figuras=N para medir */
    const TALLA = 1.25;                  /* las figuras, algo mayores que el hombre: de lejos el bloque se lee (licencia de vista) */
    const PARADA_N = 0.55;               /* el punto del clip «cubrirse» con el escudo arriba (testudo, muro) */
    const ALTO_HASTATUS = 2.11;
    const PASO = Sim.PASO;
    const CON_RATON = !!(root.matchMedia && root.matchMedia('(pointer: fine)').matches);   /* BT7 */
    /* SON4: música, voces y subtítulo (js/gfx/banda.js, js/voces.js, js/gfx/musica.js): los momentos salen del registro S.reg del simulador */
    let banda = null;
    try {
      const n0 = l => { const o = {}; for (const u of S.man) if (u.lado === l) o[u.tropa] = (o[u.tropa] || 0) + u.n0; return o; };
      if (root.Banda) banda = root.Banda.crea({ padre: el, propio: root.Banda.propioDe(n0(0), cfg.pueblo || (cfg.ejercitos && cfg.ejercitos.pueblo)), rival: root.Banda.rivalDe(n0(1)), semilla: S.sem, abajo: '96px' });
    } catch (e) { banda = null; }
    /* SON9: la arenga antes de la batalla y las preguntas de tus oficiales (js/dialogos.js, js/gfx/dialogos-ui.js). Hablan los romanos (en latín) y, en español, Cartago, los galos y los íberos; desactivado en pruebas
       automáticas (navigator.webdriver), salvo con ?arenga=1. Mientras eliges, la batalla espera (con un tope de 8 s en las preguntas). */
    const propioD = (() => { try { const o = {}; for (const u of S.man) if (u.lado === 0) o[u.tropa] = (o[u.tropa] || 0) + u.n0; return root.Banda ? root.Banda.propioDe(o, cfg.pueblo || (cfg.ejercitos && cfg.ejercitos.pueblo)) : 'romano'; } catch (e) { return 'romano'; } })();
    /* SON10: hablan los romanos (latín) y, en español, Cartago, los galos y los íberos; el resto de pueblos, no */
    const puebloD = ['cartago', 'galos', 'iberos'].includes(propioD) ? propioD : null;
    const DU = (propioD === 'romano' || puebloD) && root.DialogosUI && root.Dialogos && root.DialogosUI.quiere(cfg) ? root.DialogosUI.crea({ padre: $('hud'), abajo: '150px', abajoH: '96px', pueblo: puebloD }) : null;
    let preg = null, tPreg = 0, arengando = false;
    function preguntas(dtReal) {
      if (!DU || preg || arengando || apie || seguirChoque || S.pausa || S.fase === 'fin' || !root.Dialogos.preguntasOn()) return;   /* ajuste «Preguntas de oficiales» */
      tPreg -= dtReal; if (tPreg > 0) return; tPreg = 1;
      const Dl = root.Dialogos, p = Dl.detectar(S, puebloD); if (!p) return;
      Dl.mostrada(S, p); preg = p; sel = [p.uid]; pausa(true); pintarHud(true);
      const sigue = r => { preg = null; pausa(false); if (!r.ok && r.no) aviso(r.no); pintarHud(true); };
      DU.pregunta(p, { alElegir: k => sigue(Dl.responder(S, p, k)), alTiempo: () => { const r = Dl.porTiempo(S, p); DU.habla(r.frase, { nombre: Dl.nombreDe('tribuno', puebloD), espera: 3 }); sigue(r); if (r.ok) aviso('Sin tu orden, ' + (puebloD ? 'tu ' + Dl.nombreDe('tribuno', puebloD).toLowerCase() : 'el tribuno') + ' mantiene la línea'); } });
    }
    function arengar() {
      arengando = true; pausa(true);
      DU.arenga(id => { root.Dialogos.arengar(S, id); arengando = false; pausa(false); pintarHud(true); const a = root.Dialogos.arenga(id, puebloD); if (a) aviso(a.efecto); });
    }
    /* SON5: efectos de la batalla, los que tenía la pantalla vieja de la campaña (suena y ambiente) desde los mismos momentos que traduce Voces.deSim.
       Todo sale por Sonido.maestro; Sonido ya sabe callarse (apagado, sin toque aún, app oculta). Cada cuerno agacha la música. */
    let primerChoque = false, tRuido = 0;
    const claseDe = t => (root.DATA && root.DATA.UNITS && root.DATA.UNITS[t] && root.DATA.UNITS[t].cls) || '';
    function suena(e) {
      const So = root.Sonido; if (!So) return;
      const u = e.id !== undefined ? S.man[e.id] : null, tropa = u ? u.tropa : '', mio = e.lado === 0, cls = claseDe(tropa);
      const cuerno = (v, rival) => { if (root.Musica) root.Musica.agacha(); if (rival) So.cuernoRival(v); else So.cuerno(v); };
      switch (e.tipo) {
        case 'choque':
          if (!primerChoque) { primerChoque = true; cuerno(0.8, false); setTimeout(() => { if (!cerrado) So.cuernoRival(0.6); }, 700); setTimeout(() => { if (!cerrado) So.choque(1, 1); }, 1400); }   /* «Las líneas chocan»: cuerno propio, cuerno rival y el golpe */
          else So.choque(0.9, 1);
          break;
        case 'testudo-roto': So.choque(1, 1); break;
        case 'carga':
          if (tropa === 'elefantes' || cls === 'ele') So.elefante(0.8);
          else if (tropa === 'falange') So.falange(0.7);
          else { if (cls === 'cav') cuerno(0.6, !mio); So.carga(0.7, Math.min(1, S.man.filter(x => x.lado === e.lado && vivo(x)).reduce((a, x) => a + x.n, 0) / 1500)); }   /* SON10: la masa que suena debajo crece con el ejército */
          break;
        case 'carga-frenada': So.choque(1, 0.9); if (tropa === 'falange' || (e.con !== undefined && S.man[e.con] && S.man[e.con].tropa === 'falange')) So.falange(0.5); break;
        case 'pila': case 'tiro': So.jabalina(0.7); setTimeout(() => { if (!cerrado) So.choque(0.4, 1.3); }, 650); break;
        case 'picas-rotas': So.elefante(1); setTimeout(() => { if (!cerrado) So.choque(1, 0.8); }, 300); break;   /* UNA-5 */
        case 'desboque': So.elefante(1); setTimeout(() => { if (!cerrado) So.choque(0.8, 1); }, 500); break;
        case 'flanqueo': case 'retaguardia': case 'ruptura': case 'caida': So.choque(0.8, 0.9); break;
        case 'relevo': if (mio) { cuerno(0.5, false); } break;
        default: break;
      }
    }
    /* el fragor de fondo (grabado «lucha») sube con los manípulos que están trabados y suena un golpe suelto de vez en cuando */
    function ambiente(dt) {
      const So = root.Sonido; if (!So || !So.fondo) return;
      const lucha = S.fase !== 'fin' && !S.pausa ? S.man.filter(u => vivo(u) && u.lucha > 0) : [];
      if (!lucha.length) { if (So.fondos && So.fondos.lucha) So.fondo('lucha', 0); return; }
      tRuido -= dt; if (tRuido > 0) return;
      const emp = lucha.filter(u => u.postura === 'empujar').length;
      So.fondo('lucha', Math.min(0.5, 0.22 + 0.08 * Math.min(4, emp)));
      So.choque(0.25 + 0.2 * Math.min(4, emp), 0.8); tRuido = 1.1 + Math.random() * 0.8 - 0.15 * Math.min(4, emp);
    }
    let SOLD = null, escN = 0.84, altoN = 1.78; const soldados = new Map(), V3 = new THREE.Vector3();
    /* FI4: la física de las figuras (js/fisica-batalla.js, crearFisicaFiguras): nadie se mete dentro de otro, la carga empuja y los pila
       se clavan o rebotan. Solo cambia dónde se dibuja cada figura (f.fx, f.fz): el simulador no la lee. ?fisica=0 la apaga */
    const FIS = mods.FB && mods.FB.crearFisicaFiguras && !/[?&]fisica=0/.test(root.location ? root.location.search : '') ? mods.FB : null; let FF = null;
    const contactos = mods.cercano.crearContactos({inercia:true});
    const LUCHA = mods.LU && !/[?&]lucha=0/.test(root.location ? root.location.search : '') ? (mods.LU.crearParejas ? mods.LU.crearParejas({ talla: TALLA, escala: f => escN * f.talla * TALLA, clip: clipDe, lanza: f => LANCEROS.has(f.key), pica: f => f.key === 'falange' && f.forma === 'falange' && tieneClip(f, 'pica_baja'), debe: f => { const m = mans[f.m]; return m && m.debe || 0; }, mata: cobrar, choca: impacto, hiere: hiereA, apura: f => { const m = mans[f.m]; return !!(m && m.debe && Tv - (m.tDebe ?? Tv) > 7); } }) : mods.LU.crearLucha(TALLA,
      (a,b)=>S.cont?.[a.m]?.some(c=>c.id===b.m),
      (a,b)=>mods.cercano.distanciaGuardia(S.man[a.m],S.man[b.m])*escN*TALLA*(a.talla+b.talla)/2)) : null, PAREJAS = !!(LUCHA && LUCHA.parejas);   /* UNA-1: duelos de la primera fila */
    const RAPIDO = /^(elefantes|equites|numidas|jinetes|tesalios|general)$/;
    function leeFig(f, c) {
      if (f.est === 2) return false;
      c.x = f.x; c.z = f.z; c.yaw = f.yaw; c.vivo = f.est === 0; c.lado = f.lado; c.tipo = f.key === 'elefantes' ? 'elefante' : RAPIDO.test(f.key) ? 'jinete' : 'infante';
      c.f = -1 - f.idx; c.r = f.fila || 0; c.g = f.m; c.guardia = f.est === 0 && f.forma === 'testudo' ? (f.fila ? 'alto' : 'muro') : null;
      return true;
    }
    const nombreTropa = t => (root.DATA && root.DATA.UNITS && root.DATA.UNITS[t] && root.DATA.UNITS[t].n) || t;
    const vivo = u => u.estado === 'firme' || u.estado === 'duda';
    const yawDe = a => Math.atan2(Math.cos(a), -Math.sin(a));       /* ángulo del simulador (0 = +x) → giro de la figura (mira a +Z con 0) */

    /* ---------- escena ---------- */
    const lienzo = $('lienzo');
    const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
    let dpr = Math.min(window.devicePixelRatio || 1, 2); renderer.setPixelRatio(dpr);
    import('./gfx/embellecer.js').then(E => E.montar(lienzo)).catch(() => null);   /* ARTE: embellecer (apagado de serie; se enciende en el Taller F2) */
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    C.prepararLuz(THREE, renderer);   /* la gradación de color de GM43e (js/gfx/campo-mando.js) */
    const escena = new THREE.Scene(), camara = new THREE.PerspectiveCamera(45, 1, 1, 12000);
    let entorno = null;
    let ancho = 0, alto = 0, vertical = true;
    let apie = null, oficial = null, ofT = 0; const OFP = new THREE.Vector3(), OFL = new THREE.Vector3(), OFP2 = new THREE.Vector3(), OFL2 = new THREE.Vector3();   /* LP7: a pie, { id, P, frame, pausaAntes }: la capa del bloque está abierta (ver bajar) */
    function medir() {
      ancho = window.innerWidth; alto = window.innerHeight; vertical = alto > ancho;
      renderer.setSize(ancho, alto, false); camara.aspect = ancho / alto; camara.fov = vertical ? 54 : 40; camara.near = 1; camara.updateProjectionMatrix();
    }
    window.addEventListener('resize', medir); medir();
    const salidas = [() => window.removeEventListener('resize', medir)];

    /* ---------- cámara tipo Total War: alta y oblicua, mirando hacia el enemigo; d = distancia ---------- */
    const cam = { x: 0, z: 0, d: 300 }, D_MIN = 14, D_MAX = 900;   /* UNA-1: se puede acercar hasta ver el duelo de la primera fila (antes 40 m) */
    const inclina = d => CON_RATON && !vertical ? 0.33 + 0.62 * Math.min(1, Math.max(0, (d - D_MIN) / 520)) : 0.62 + 0.36 * Math.min(1, Math.max(0, (d - D_MIN) / 600));    /* de cerca, más baja; de lejos, casi desde arriba */
    // Q/E alteran la cota, con el mismo punto de mira y la misma posición en planta.
    // La rueda conserva su zoom habitual y la altura relativa elegida.
    let cota=1,cotaOficial=1;
    function ajustaAltura(delta){
      if(oficial!=null){
        cotaOficial=Math.max(.45,Math.min(4,cotaOficial*Math.exp(delta)));
        camOficial();return;
      }
      const base=Math.sin(inclina(cam.d))*cam.d;
      cota=Math.max(Math.max(1.7/base,.10),Math.min(1350/base,6,cota*Math.exp(delta)));
      ponCamara();
    }
    function ponCamara() {
      cam.d = Math.max(D_MIN, Math.min(D_MAX, cam.d)); cam.x = Math.max(-700, Math.min(700, cam.x)); cam.z = Math.max(-420, Math.min(420, cam.z));
      const p = inclina(cam.d),y=Math.max(1.7,Math.min(1350,Math.sin(p)*cam.d*cota));
      camara.position.set(cam.x,y,cam.z + Math.cos(p)*cam.d);camara.lookAt(cam.x,0,cam.z);camara.updateMatrixWorld();
    }
    /* CG4b: el encuadre inicial deja ver los dos ejércitos enteros en la parte libre de la pantalla: entre la barra de arriba
       y la ficha de abajo (en horizontal, también sobre los botones de órdenes, que salen al elegir). Desde detrás de la legión,
       como en Total War; se acerca todo lo que se pueda sin cortar a nadie. */
    function libre() {   /* arriba se dejan 54 px más: los estandartes miden al menos 46 en pantalla (js/gfx/estandartes.js) */
      const r = id => { const e = $(id); return e && !e.hidden ? e.getBoundingClientRect() : null; };
      const ar = r('arriba'), ab = r('ficha');
      const bajo = alto < 480;   /* el móvil tumbado: poco alto, cada píxel cuenta */
      let arriba = (ar ? ar.bottom + 8 : 60) + (bajo ? 26 : 54), abajo = ab && ab.height ? ab.top - 8 : alto - 80;
      if (!vertical) abajo = Math.min(abajo, alto - 160);   /* en horizontal, por encima de los botones de órdenes y las tarjetas (unos 150 px; aún no están pintados cuando se coloca la cámara) */
      if (abajo - arriba < alto * (bajo ? 0.2 : 0.3)) { arriba = alto * 0.12; abajo = alto * 0.8; }
      return { arriba, abajo, izq: 10, der: ancho - 10 };
    }
    function camaraInicial() {
      cota=1;
      const us = S.man.filter(vivo); if (!us.length) { cam.x = 0; cam.z = 0; cam.d = 300; ponCamara(); return; }
      const L = libre(), pts = [];
      for (const u of us) { const F = Sim.frente(u) / 2 + 2, Df = Sim.fondo(u) / 2 + 2, c = Math.cos(u.a), sn = Math.sin(u.a);
        for (const [a, b] of [[-F, -Df], [F, -Df], [-F, Df], [F, Df]]) { const x = u.x + a * sn + b * c, y = u.y - a * c + b * sn; pts.push([x, 0, -y]); } }   /* las esquinas, en el suelo (el estandarte va en el margen de arriba) */
      let x0 = 1e9, x1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); }
      const caja = () => { let a = 1e9, b = -1e9, l = 1e9, r = -1e9, atras = false; for (const p of pts) { V3.set(p[0], p[1], p[2]).project(camara); if (V3.z > 1) atras = true; const px = (V3.x + 1) / 2 * ancho, py = (1 - V3.y) / 2 * alto; a = Math.min(a, py); b = Math.max(b, py); l = Math.min(l, px); r = Math.max(r, px); } return { a, b, l, r, atras }; };
      const enZ = () => {   /* coloca cam.z para que la caja quede centrada en vertical en la parte libre */
        let lo = -900, hi = 900; const meta = (L.arriba + L.abajo) / 2;
        for (let k = 0; k < 40; k++) { cam.z = (lo + hi) / 2; ponCamara(); const q = caja(); if (q.atras || (q.a + q.b) / 2 > meta) lo = cam.z; else hi = cam.z; }   /* subir cam.z sube lo que se ve en pantalla */
        ponCamara(); return caja();
      };
      cam.x = (x0 + x1) / 2;
      let mejor = null;
      for (let d = 120; d <= D_MAX; d += 10) {
        cam.d = d; const q = enZ();
        if (!q.atras && q.a >= L.arriba && q.b <= L.abajo && q.l >= L.izq && q.r <= L.der) { mejor = d; break; }
      }
      cam.d = mejor || D_MAX; enZ();
      /* en el móvil, un ejército grande se veía como puntos, desde 750 m de alto: si no caben los dos de cerca, se empieza por el tuyo (el otro, en el mapa pequeño) */
      if (!CON_RATON && cam.d > 560) {
        const mio = us.filter(u => u.lado === 0), z = mio.map(u => -u.y).sort((a, b) => a - b), x = mio.map(u => u.x); if (!mio.length) return;
        cam.d = 460; cam.x = (Math.min(...x) + Math.max(...x)) / 2; const zm = (z[0] + z[z.length - 1]) / 2, meta = L.arriba + 0.62 * (L.abajo - L.arriba);
        let lo = -900, hi = 900; for (let k = 0; k < 40; k++) { cam.z = (lo + hi) / 2; ponCamara(); V3.set(cam.x, 0, zm).project(camara); if (V3.z > 1 || (1 - V3.y) / 2 * alto > meta) lo = cam.z; else hi = cam.z; }
        ponCamara(); return;
      }
      if (!CON_RATON || vertical) return;
      /* BT7: en el ordenador se empieza más cerca y más bajo, detrás de los tuyos, con el enemigo al fondo: se ven hombres y campo, no puntos */
      const lejosD = cam.d, zL = cam.z, xL = cam.x, mios = us.filter(u => u.lado === 0), ellos = us.filter(u => u.lado !== 0); if (!mios.length) return;
      const X = mios.reduce((s, u) => s + u.x, 0) / mios.length, Zd = Math.min(...mios.map(u => -u.y)); let visto = false; let delante = mios.filter(u => -u.y < Zd + 45); if (delante.length < mios.length / 2) delante = mios;   /* la reserva puede quedar bajo los mandos, pero no la línea principal (BT10: en ejércitos pequeños los hastati empezaban tapados) */
      for (let d = 150; d < lejosD && !visto; d += 10) {
        cam.d = d; cam.x = X; cam.z = Zd - d * 0.1; ponCamara();
        visto = delante.every(u => { V3.set(u.x, 0, -u.y).project(camara); return V3.z < 1 && Math.abs(V3.x) < 0.93 && V3.y > -0.56; }) && ellos.every(u => { V3.set(u.x, 8, -u.y).project(camara); return V3.y < 0.86; });
      }
      if (!visto) { cam.d = lejosD; cam.x = xL; cam.z = zL; ponCamara(); }
    }

    /* ---------- figuras: cada manípulo, k figuras dentro de su rectángulo frente × fondo ---------- */
    const mans = [], figs = [], mallas = new Map();
    let Tv = 0, acum = 0, vel = 1, lista = false, cerrado = false, sel = [], varios = false, porFig = 4;
    let previo = S.man.map(u => ({ x: u.x, y: u.y, a: u.a }));
    function cuantas(u) {
      if (u.tropa === 'elefantes') return Math.max(2, Math.round(u.n0 / 3));
      if (!NUEVO[u.tropa]) return Math.max(3, Math.min(16, Math.round(u.n0 / (porFig * 2.5))));   /* a caballo (0 A.D., sin niveles de detalle: 3 300 triángulos cada uno): menos figuras */
      return Math.max(3, Math.min(40, Math.round(u.n0 / porFig)));
    }
    /* CG4b: la caballería de 0 A.D. salía negra. No era la luz: sus caballos son así en el arte (pelo negro, de media 31/255,
       y castaño oscuro, 65/255), y desde arriba y de lejos se leían como manchas negras. Aquí solo, sin tocar el arte ni
       js/gfx/units.js, se aclara la celda del caballo (la cuarta de arriba a la izquierda del atlas): un negro mate y un castaño. */
    const ACLARA = { equites: 5.5, jinetes: 3.4, numidas: 3.4, tesalios: 3.4 }, matCab = new Map();
    function materialDe(u, color) {
      const base = unitMaterialReal(u, color), k = ACLARA[u.key]; if (!k) return base;
      const id = u.key + color; if (matCab.has(id)) return matCab.get(id);
      const m = base.clone(), antes = base.onBeforeCompile;
      m.onBeforeCompile = (sh, r) => { antes(sh, r); sh.fragmentShader = sh.fragmentShader.replace('diffuseColor.rgb *= tx.rgb;', 'if (vMapUv.x < 0.5 && vMapUv.y < 0.5) tx.rgb *= ' + k.toFixed(2) + ';\n  diffuseColor.rgb *= tx.rgb;'); };
      m.customProgramCacheKey = () => 'aqvila-real-caballo-' + k;
      matCab.set(id, m); salidas.push(() => m.dispose()); return m;
    }
    function preparar() {
      const total = S.man.reduce((s, u) => s + u.n0, 0); porFig = Math.max(3, total / MAXF);
      const cuenta = {};
      for (const u of S.man) {
        const k = cuantas(u), m = { id: u.id, k, por: u.n0 / k, fs: [], vivos: [] };
        for (let j = 0; j < k; j++) {
          const r = q => { const v = Math.sin((figs.length + 1) * 127.1 + q * 311.7) * 43758.5453; return v - Math.floor(v); };
          const f = { m: u.id, key: u.tropa, lado: u.lado, idx: figs.length, x: u.x, z: -u.y, yaw: yawDe(u.a), est: 0, t0: 0, fase: r(7), ritmo: 0.9 + 0.2 * r(8), ph: r(9) * 3,
            vr: [r(1), r(2), r(3), r(4)], talla: 0.96 + 0.08 * r(5), vq: ['quieto', 'quieto2', 'quieto3'][Math.floor(r(6) * 2.999)], jx: r(10) - 0.5, jy: r(11) - 0.5, ve: 0, marcha: 0, nv: 3, dc: 0 };
          const id = u.tropa + u.lado; f.slot = cuenta[id] = (cuenta[id] || 0) + 1; f.slot--;
          figs.push(f); m.fs.push(f); m.vivos.push(f);
        }
        mans[u.id] = m;
      }
      { const ref = [...soldados.values()].find(s => s.nombre === 'hastatus'), uh = getUnit('hastati'); altoN = uh ? uh.height : 1.78; escN = altoN / (ref ? ref.alto : ALTO_HASTATUS); }
      for (const id in cuenta) {
        const key = id.slice(0, -1), lado = +id.slice(-1), u = getUnit(key), N = soldados.get(id);
        if (N) { mallas.set(id, { u, N, nv: N.niveles.map(s => { const t = SOLD.tropa(s, cuenta[id], !PAREJAS); escena.add(t.malla); return t; }) }); continue; }
        if (!u) continue;
        const g = instancedGeometry(u, cuenta[id]), malla = new THREE.InstancedMesh(g, materialDe(u, COLOR[lado]), cuenta[id]); malla.frustumCulled = false; escena.add(malla);
        mallas.set(id, { malla, fr: g.attributes.aFrame, u });
      }
      /* sombra de cada figura, alargada hacia donde la echa el sol bajo (sin mapa de sombras: no cuesta ni una llamada más) */
      const so = entorno.sombra, gso = new THREE.CircleGeometry(0.62, 12), kso = Math.max(1, 2.1 * so.largo / 1.24);
      gso.scale(1, kso, 1).translate(0, 0.62 * (kso - 1) * 0.92, 0).rotateX(-Math.PI / 2).rotateY(Math.atan2(so.dx, so.dz) + Math.PI);
      if (entorno.sol) entorno.sol.shadow.mapSize.set(2048, 2048); sombras = new THREE.InstancedMesh(gso, new THREE.MeshBasicMaterial({ color: '#1c140a', transparent: true, opacity: 0.34, depthWrite: false }), figs.length);
      sombras.frustumCulled = false; sombras.renderOrder = 1; escena.add(sombras);
      /* el rectángulo de cada manípulo en el suelo (borde grueso = su frente), y los fantasmas dorados del destino */
      const tex = texturaRect(), geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
      const mat = () => new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
      rects = new THREE.InstancedMesh(geo, mat(), S.man.length); rects.frustumCulled = false; rects.renderOrder = 2; escena.add(rects);
      for (let i = 0; i < S.man.length; i++) rects.setColorAt(i, new THREE.Color('#fff'));
      fantasmas = new THREE.InstancedMesh(geo, mat(), S.man.length); fantasmas.frustumCulled = false; fantasmas.renderOrder = 3; fantasmas.count = 0; escena.add(fantasmas);
      fantasmas.material.opacity = 0.85; fantasmas.material.color.set('#ffd76a');
      flecha = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5), new THREE.MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false }));
      flecha.renderOrder = 3; flecha.visible = false; escena.add(flecha);
      /* UNA-3a: las flechas de las órdenes en el suelo (tramos y puntas); las de «después», punteadas */
      { const mf = () => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false });
        const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, 0, -1], 3)); gp.setIndex([0, 1, 2]); gp.computeVertexNormals();
        tramos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5), mf(), MAX_TRAMOS); puntas = new THREE.InstancedMesh(gp, mf(), MAX_PUNTAS);
        for (const m of [tramos, puntas]) { m.frustumCulled = false; m.renderOrder = 4; m.count = 0; m.material.side = THREE.DoubleSide; escena.add(m); m.setColorAt(0, CT.set('#fff')); }
        salidas.push(() => { for (const m of [tramos, puntas]) { m.geometry.dispose(); m.material.dispose(); } }); }
      salidas.push(() => { tex.dispose(); geo.dispose(); });
      if (SOLD && SOLD.crearPila) { pila = SOLD.crearPila(escena, TALLA); salidas.push(() => pila.soltar()); }   /* PIL3: pila en el aire */
      for (const u of S.man) { const b = document.createElement('div'); b.className = 'mn-e' + (u.lado ? ' ene' : ''); b.innerHTML = '<i class="h"><b></b><b class="her"></b></i><i class="m"><b></b></i><i class="f"><b></b></i><s class="mot"></s>'; $('capa').appendChild(b); mans[u.id].barra = b; }
    }
    let sombras = null, rects = null, fantasmas = null, flecha = null, pila = null, tramos = null, puntas = null;
    const MAX_TRAMOS = 400, MAX_PUNTAS = 80;
    /* CG8a: cámara de cine (js/gfx/cine-mando.js) y estandarte de cada manípulo (js/gfx/estandartes.js) */
    let cine = null, estandartes = null; const celdaDe = [];
    function crearEst(ES) {
      const cel = {}, letras = []; let k = [0, 0];
      for (const u of S.man) { const c = u.lado + ':' + u.tropa; if (cel[c] === undefined) { cel[c] = k[u.lado]++ % 8; letras.push([String(nombreTropa(u.tropa)).trim().charAt(0).toUpperCase(), u.lado, cel[c]]); } celdaDe[u.id] = cel[c]; }
      return ES.crearEstandartes({ THREE, escena, n: S.man.length, talla: TALLA, letras, pano: COLOR });
    }
    /* BT1: un solo distintivo por unidad (estandarte y, pegada debajo, su barra), y nunca una pila: se colocan por interés (el elegido,
       los tuyos, los más cerca de la cámara) y el que taparía a otro ya puesto se oculta entero (estandarte y barra). Casi siempre
       sobran los del rival lejanos. «distintivos» guarda en pantalla el rectángulo de cada uno (lo lee el juez de BT1) */
    const oculto = new Set(), distintivos = []; let amontona = false;
    const PX = new THREE.Vector3();
    function despeja(pos) {
      oculto.clear(); distintivos.length = 0;
      const kpx = alto / (2 * Math.tan(camara.fov * Math.PI / 360)), cp = camara.position, L = [];
      for (const u of S.man) {
        const q = pos[u.id]; if (!q) continue;
        const d = Math.hypot(q.x - cp.x, cp.y, q.z - cp.z), H = Math.min(Math.max(5.6 * TALLA, 46 * d / kpx) * (sel.includes(u.id) ? 1.15 : 1), 0.12 * alto * d / kpx);
        PX.set(q.x, 0.92 * H, q.z).project(camara); if (PX.z > 1 || Math.abs(PX.x) > 1.2 || Math.abs(PX.y) > 1.2) continue;
        const xa = (PX.x + 1) / 2 * ancho, ya = (1 - PX.y) / 2 * alto; PX.set(q.x, 0.3 * H, q.z).project(camara);
        const yb = (1 - PX.y) / 2 * alto + 17, h = Math.max(20, yb - ya), w = Math.max(30, h * 0.62);   /* el paño (0,46 × 0,6 de H) y la barra debajo */
        L.push({ id: u.id, l: xa - w / 2, r: xa + w / 2, t: ya, b: yb, p: (sel.includes(u.id) ? 1e6 : 0) + (u.lado ? 0 : 1e5) - d });
      }
      L.sort((a, b) => b.p - a.p);
      /* ni encima de la ficha, la barra de órdenes, las formas o la barra de arriba */
      const Z = ['ficha', 'ordenes', 'formas', 'arriba', 'mapa', 'duelo', 'tropas'].map(k => $(k)).filter(e => e && !e.hidden && e.offsetParent !== null).map(e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; });
      const enZona = a => Z.some(z => a.l < z.r && a.r > z.l && a.t < z.b && a.b > z.t);
      const pisa = (a, b) => { const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l), oy = Math.min(a.b, b.b) - Math.max(a.t, b.t); return ox > 0 && oy > 0 && ox * oy > 0.12 * Math.min((a.r - a.l) * (a.b - a.t), (b.r - b.l) * (b.b - b.t)); };
      for (const a of L) { if (!amontona && ((a.p < 1e6 && distintivos.some(b => pisa(a, b))) || enZona(a))) oculto.add(a.id); else distintivos.push(a); }
    }
    function pintarEstandartes() {
      if (!estandartes) return; const al = Math.max(0, Math.min(1, acum / PASO)), pos = [];
      for (const u of S.man) { const p0 = previo[u.id] || u; if (!(u.estado === 'fuera' || u.estado === 'caida' || u.n <= 0)) pos[u.id] = { x: p0.x + (u.x - p0.x) * al, z: -(p0.y + (u.y - p0.y) * al) }; }
      despeja(pos);
      for (const u of S.man) { const p0 = previo[u.id] || u, fuera = u.estado === 'fuera' || u.estado === 'caida' || u.n <= 0 || oculto.has(u.id);
        const ap = aparta[u.id] || { x: 0, y: 0 };   /* BT2: con su bloque, si se apartó del rival */
        estandartes.pon(u.id, p0.x + (u.x - p0.x) * al + ap.x, -(p0.y + (u.y - p0.y) * al + ap.y), celdaDe[u.id] || 0, u.lado, fuera ? -1 : sel.includes(u.id) ? 1 : vivo(u) ? 0 : 2); }
      estandartes.fin(camara, alto, Tv + performance.now() / 4000);
    }
    function texturaRect() {
      const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');   /* BT7: línea fina y casi sin relleno: que se vea el campo */
      g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(0, 0, 256, 256);
      g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 3; g.strokeRect(2, 2, 252, 252);
      g.fillStyle = 'rgba(255,255,255,0.95)'; g.fillRect(0, 246, 256, 10);           /* el frente (abajo en el lienzo = delante en el suelo) */
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
    }

    /* cuántos hombres de frente. Al llegar al choque, el muro de escudos abre hileras y ocupa su frente entero: cada uno con un rival delante */
    const columnas = (m, u, n, F, Df) => { const c = Math.max(1, Math.min(n, Math.round(Math.sqrt(n * F / Math.max(1, Df))))); const k = Math.max(1, Math.round(F / (1.6 * TALLA)));   /* 25/12: hombro con hombro, dos parejas se confundían en una */ return !m.abre && !(PAREJAS && m.trab) ? c : u.forma === 'muro' ? Math.max(Math.min(c, k), Math.min(Math.ceil(n / 2), k)) : u.forma === 'linea' || u.forma === 'abierto' ? Math.min(c, k) : c; };
    const cercaRival = u => { for (const v of S.man) if (v.lado !== u.lado && vivo(v) && Math.hypot(v.x - u.x, v.y - u.y) < 34) return true; return false; };
    /* reparto en filas dentro del rectángulo: fila 0 = la primera, la que lucha */
    /* contra la falange, el bloque entero se queda donde llegan las picas (el simulador junta los rectángulos; esto es solo aspecto) */
    function apartaDePicas(m, u, lucha, dt, salto) {
      let quiere = 0; const c = lucha && S.cont[u.id].find(c => c.cara === 'frente' && S.man[c.id].tropa === 'falange' && S.man[c.id].forma === 'falange' && S.cont[c.id].some(k => k.id === u.id && k.cara === 'frente')), r = c && mans[c.id];
      if (r && LUCHA.punta && m.vivos.length && r.vivos.length) {
        const media = L => { let x = 0, z = 0, k = 0; for (const f of L) if (f.fila === 0) { x += f.x; z += f.z; k++; } return k ? [x / k, z / k] : null; }, a = media(m.vivos), b = media(r.vivos), g = r.vivos[0];
        if (a && b) { const hueco = (a[0] - b[0]) * Math.sin(g.yaw) + (a[1] - b[1]) * Math.cos(g.yaw), falta = LUCHA.punta(g) - hueco; quiere = Math.max(0, Math.min(4, (m.atras || 0) + falta * (u.tropa === 'falange' ? 0.5 : 1))); }
      }
      const q = quiere - (m.atras || 0), t = 1.1 * TALLA * dt; m.atras = salto ? 0 : (m.atras || 0) + Math.max(-t, Math.min(t, q));
    }
    function sitio(m, u, i, n, F, Df) {
      const cols = m.cols || columnas(m, u, n, F, Df), filas = m.cols ? m.filas : Math.ceil(n / cols), fila = Math.floor(i / cols), col = i % cols;
      const enFila = !m.cols && fila === filas - 1 ? n - fila * cols : cols;
      let ancho = F; if (u.forma === 'cuna') ancho = F * (0.3 + 0.7 * (fila + 0.5) / filas);
      const sueltos = u.forma === 'abierto' ? 0.8 : u.forma === 'testudo' || u.forma === 'falange' ? 0.08 : 0.3;
      const lx = ((col + 0.5) / enFila - 0.5) * ancho, ly = (0.5 - (fila + 0.5) / filas) * Df;
      const JT = TESTUDO_JUNTO && !(m.abre && u.forma === 'muro') && JUNTOS[u.forma]; if (JT) { const dx = Math.max(JT[0], u.forma === 'testudo' ? anchoEsc(u) * 1.02 : 0) * TALLA * escN, dz = JT[1] * TALLA * escN; return [(col - (enFila - 1) / 2) * dx, ((filas - 1) / 2 - fila) * dz, fila, 0]; }   /* UNA-5: el testudo se cierra hombro con hombro y escudo con escudo: el techo no deja huecos */
      return [lx, ly, fila, sueltos];
    }
    /* BT7: lo ancho del escudo de esa tropa (medido en su modelo): en testudo van separados justo eso, y no se atraviesan */
    const anchoEsc = u => { const m = mallas.get(u.tropa + u.lado); return (m && m.nv && m.nv[0].s.j.anchoE) || 0; };
    const mezclaAng = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };

    /* UNA-5 · el empuje a oleadas (como en el muro): el bloque trabado va y viene medio paso, cada manípulo a su compás; las de detrás, con retraso */
    /* mueve las figuras hacia su sitio. dt = segundos de batalla (0 en pausa); salto = colocarlas ya (tras saltar tiempo) */
    /* BT2 · cara a cara, sin meterse unos en otros. El simulador lleva bloques: al chocar (y más al cargar de lado) los rectángulos se
       montan unos metros y las figuras de los dos bandos se mezclaban en un amasijo. Aquí, solo en lo que se ve, cada pareja trabada se
       separa a lo largo de la línea entre sus centros lo justo para que entre las dos primeras filas quede un paso (HUECO_FR): cada bloque
       retrocede la mitad, entero, sin deshacer sus filas. Lo que se juega (bajas, moral, empuje) no cambia */
    const HUECO_FR = 1.15 * TALLA, aparta = [];
    function apartar(al) {
      aparta.length = 0; if (!S.cont) return;
      const P = []; for (const u of S.man) { const p0 = previo[u.id] || u; P[u.id] = { x: p0.x + (u.x - p0.x) * al, y: p0.y + (u.y - p0.y) * al, a: mezclaAng(p0.a, u.a, al) }; }
      const medio = (u, nx, ny) => { const a = P[u.id].a, c = Math.cos(a), s = Math.sin(a); return Math.abs(nx * c + ny * s) * Sim.fondo(u) / 2 + Math.abs(nx * s - ny * c) * Sim.frente(u) / 2; };   /* medio ancho del rectángulo visto a lo largo de n */
      for (const u of S.man) {
        const cs = S.cont[u.id]; if (!cs || !cs.length || u.estado === 'fuera' || u.estado === 'caida') continue;
        for (const c of cs) {
          if (c.id < u.id) continue; const v = S.man[c.id]; if (!v || v.estado === 'fuera' || v.estado === 'caida') continue;
          const A = P[u.id], B = P[v.id], dx = B.x - A.x, dy = B.y - A.y, D = Math.hypot(dx, dy) || 0.01, nx = dx / D, ny = dy / D;
          let sobra=medio(u,nx,ny)+medio(v,-nx,-ny)+HUECO_FR-D;
          if(!PAREJAS&&mods.cercano.enPrimera(u)&&mods.cercano.enPrimera(v)){
            // Una ficha representa varios hombres. Calcular el contacto a
            // partir de los pies de la fila dibujada, no del rectángulo lógico.
            const fila=h=>{
              const n=mans[h.id]?.vivos.length||1;
              const [x,y]=sitio(mans[h.id],h,0,n,Sim.frente(h),Sim.fondo(h)),a=P[h.id].a;
              return Math.abs(y*(nx*Math.cos(a)+ny*Math.sin(a)))+Math.abs(x*(nx*Math.sin(a)-ny*Math.cos(a)));
            };
            const margen=mods.cercano.distanciaGuardia(u,v)*escN*TALLA;
            sobra=fila(u)+fila(v)+margen-D;
          }else if(sobra<=0)continue;
          const au = aparta[u.id] || (aparta[u.id] = { x: 0, y: 0 }), av = aparta[v.id] || (aparta[v.id] = { x: 0, y: 0 });
          const desplazamiento=(av.x-au.x)*nx+(av.y-au.y)*ny;
          const k=PAREJAS?Math.min(sobra,8)/2:Math.max(-8,Math.min(sobra-desplazamiento,8))/2;
          au.x -= nx * k; au.y -= ny * k; av.x += nx * k; av.y += ny * k;
        }
      }
      enCola(P);
    }
    /* Varios manípulos del mismo bando pueden acudir al mismo punto, y el simulador los deja uno encima de otro. El primero que
       llegó al contacto da la cara. Los demás se dibujan detrás, en espera, y avanzan cuando les toca */
    const turnoC=new Map(),apilados=new Set();
    function enCola(P){
      for(const u of S.man){
        const c=S.cont[u.id]?.length&&vivo(u)&&mods.cercano.enPrimera(u);
        // Al romperse el contacto siguen en fila mientras estén encimados.
        // Si la fila se deshace de golpe, todos vuelven al mismo punto.
        if(!c&&(!vivo(u)||!apilados.has(u.id)))turnoC.delete(u.id);else if(c&&!turnoC.has(u.id))turnoC.set(u.id,turnoC.size?Math.max(...turnoC.values())+1:0);
      }
      apilados.clear();
      if(!turnoC.size)return;
      for(const lado of [0,1]){
        const us=S.man.filter(u=>u.lado===lado&&vivo(u)&&mods.cercano.enPrimera(u)&&P[u.id])
          .sort((a,b)=>(turnoC.get(a.id)??1e6+a.id)-(turnoC.get(b.id)??1e6+b.id));
        for(let i=1;i<us.length;i++){
          const u=us[i],p=P[u.id];
          for(let j=0;j<i;j++){
            const v=us[j],q=P[v.id];
            if(!turnoC.has(v.id)&&!turnoC.has(u.id))continue;
            if(Math.abs(q.x-p.x)+Math.abs(q.y-p.y)>60||Math.cos(p.a-q.a)<.5)continue;
            const au=aparta[u.id],av=aparta[v.id],nx=Math.cos(q.a),ny=Math.sin(q.a);
            const x=p.x+(au?.x||0)-q.x-(av?.x||0),y=p.y+(au?.y||0)-q.y-(av?.y||0);
            const lado2=(Sim.frente(u)+Sim.frente(v))/2-Math.abs(x*ny-y*nx),dentro=(Sim.fondo(u)+Sim.fondo(v))/2+1.1*TALLA+x*nx+y*ny;
            if(lado2<=0||dentro<=0||dentro>Sim.fondo(u)+Sim.fondo(v)+4)continue;
            const k=dentro*Math.min(1,lado2/(.22*Math.min(Sim.frente(u),Sim.frente(v))));
            const w=au||(aparta[u.id]={x:0,y:0});w.x-=nx*k;w.y-=ny*k;
            apilados.add(u.id).add(v.id);
          }
        }
      }
    }
    /* LU1: toda muerte pasa por aquí (alMorir: para medir con tools/mide-lucha.mjs, antes de que el rival «dé» el golpe) */
    let alMorir = null;
    function matar(f, salto) { if (!salto && alMorir) alMorir(f, Tv); f.est = 1; f.t0 = Tv; if (salto) f.t0 = Tv - 9; else if (LUCHA) LUCHA.muere(f, Tv); }
    function quitar(m, u, i, salto) {
      const cols = Math.max(1, Math.round(Math.sqrt(m.vivos.length * Sim.frente(u) / Math.max(1, Sim.fondo(u))))), f = m.vivos[i];
      let j = i; for (; j + cols < m.vivos.length; j += cols) m.vivos[j] = m.vivos[j + cols];   /* el hueco lo cubre el de detrás en su hilera */
      const cola = m.vivos.pop(); if (j < m.vivos.length) m.vivos[j] = cola;
      matar(f, salto); if (!salto && entorno && entorno.golpe && f.nv < 2) entorno.golpe(f.x, f.z, 1.2 * TALLA, f.yaw || 0, 0.3);   /* UNA-5: el que cae levanta polvo */
    }
    /* LU1 · «quien cae, cae de un golpe» (paso 1 del plan, 22/12). Cuando el simulador quita hombres a un bloque trabado, nadie cae al azar:
       queda a deber, y muere el primero de su primera fila al que le entra un golpe del rival (js/gfx/lucha.js marca d.pegado al llegar).
       El simulador sigue decidiendo cuántos mueren; solo cambia cuándo y quién. Si en ESPERA_GOLPE s no llega ningún golpe, cae como antes */
    const ESPERA_GOLPE = 3, cobrado = new WeakMap();
    function golpeQueEntra(m) {
      for (const g of m.vivos) { if (!g.lucha || g.est !== 0) continue;
        for (const f of figs) { const d = f.du; if (f.est !== 0 || !d || d.rival !== g || !d.pegado || (d.st !== 'golpe' && d.st !== 'empuje')) continue;
          if (cobrado.get(d) === d.t0) continue; cobrado.set(d, d.t0); return g; } }
      return null;
    }
    /* LA LUCHA EN PAREJA: el simulador dice cuántos caen (m.debe) y cada caída se cobra en el siguiente golpe que entra. Al caído lo releva el de
       detrás de su misma hilera; los demás no se mueven de su sitio */
    function releva(m, i, cols, salto) { const f = m.vivos[i]; if (!salto && alMorir) alMorir(f, Tv); if (cols) { let j = i; while (j + cols < m.vivos.length) { m.vivos[j] = m.vivos[j + cols]; j += cols; } m.vivos.splice(j, 1); } else m.vivos.splice(i, 1); f.est = 1; f.t0 = salto ? Tv - 9 : Tv; return f; }
    function cobrar(f, quien, como) {
      const m = mans[f.m], i = m ? m.vivos.indexOf(f) : -1; if (i < 0 || !(m.debe > 0)) return false;
      releva(m, i, m.cols); m.debe--; m.tDebe = Tv; f.cae = como; f.golpeDe = quien.idx; const x = f.x + (f.fx || 0), z = f.z + (f.fz || 0); if (entorno && entorno.golpe && f.nv < 2) entorno.golpe(x, z, 0.8 * TALLA, f.yaw || 0, 0.2);
      if (entorno && entorno.herida && f.nv < 2) { const q = quien.du, dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz) || 1; entorno.herida(x - dx / d * 0.18, (/_r/.test(como) ? 1.05 : como === 'muere2' ? 0.95 : como === 'muere3' ? 1.34 : 1.24) * TALLA * escN, z - dz / d * 0.18, -dx / d * 0.5, -dz / d * 0.5, 22); }
      return true;
    }
    /* un golpe que entra y no mata: sangre donde ha dado (la mancha la pinta js/gfx/soldado.js con f.her) */
    const ALTO_HERIDA = { 1: 0.6, 2: 1.36, 4: 1.04, 8: 1.55 };
    function hiereA(f, quien, bit, alto) {
      if (!entorno || !entorno.herida || f.nv >= 2) return; const p = f.du, q = quien.du, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || 1;
      entorno.herida(p.x - dx / d * 0.16, (alto || ALTO_HERIDA[bit] || 1.2) * TALLA * escN, p.z - dz / d * 0.16, -dx / d * 0.5, -dz / d * 0.5, 14);
    }
    /* el arma da en el escudo (o en el otro hierro, si lo aparta con el arma): solo en los hombres de cerca */
    function impacto(f, g, res, por) {
      if (!entorno || !entorno.impacto || g.nv >= 2) return; const q = f.du, p = g.du, dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 1, k = TALLA * escN;
      entorno.impacto(p.x + dx / d * 0.44 * k, (por === 'bajo' ? 0.92 : por === 'escudo' ? 1.1 : 1.3) * k, p.z + dz / d * 0.44 * k, dx / d, dz / d, res === 'aparta' ? 'hierro' : 'madera');
    }
    const ESPERA_CAIDA = 14;     /* s: si en ese tiempo no ha habido golpe que la cobre (nadie delante, flechas), la caída sale igual: el más herido no puede más */
    function colocar(dt, salto) {
      const al = Math.max(0, Math.min(1, acum / PASO));
      apartar(al);
      for (const u of S.man) {
        const m = mans[u.id]; if (!m) continue;
        const p0 = previo[u.id] || u, ap = aparta[u.id], px = p0.x + (u.x - p0.x) * al + (ap ? ap.x : 0), py = p0.y + (u.y - p0.y) * al + (ap ? ap.y : 0), pa = mezclaAng(p0.a, u.a, al);
        let quiero = u.estado === 'caida' ? 0 : u.n <= 0 ? 0 : Math.max(1, Math.ceil(u.n / m.por - 0.35));
        if (u.estado === 'fuera') { for (const f of m.vivos) f.est = 2; m.vivos = []; continue; }
        const lucha = !!(S.cont && S.cont[u.id] && S.cont[u.id].length);
        if (PAREJAS && !salto) {
          if (lucha && vivo(u)) { m.debe = Math.max(0, m.vivos.length - quiero); if (!m.debe) m.tDebe = Tv; else if (Tv - (m.tDebe ?? (m.tDebe = Tv)) > ESPERA_CAIDA || m.debe > 0.3 * m.fs.length) { quiero = m.vivos.length - 1; m.tDebe = Tv - ESPERA_CAIDA + 0.4; } else quiero = m.vivos.length; }
          else { m.debe = 0; if (m.vivos.length > quiero) { if (Tv - (m.tSuelto || -9) > 0.12) { m.tSuelto = Tv; quiero = Math.max(quiero, m.vivos.length - 1); } else quiero = m.vivos.length; } }   /* los que quedaban por caer cuando el manípulo se rompe: de uno en uno, no todos a la vez */
        }
        if (!PAREJAS && lucha && LUCHA && !salto && m.vivos.length > quiero && Tv - (m.tDebe ?? Tv) < ESPERA_GOLPE) {
          m.tDebe ??= Tv;
          for (let g; m.vivos.length > quiero && (g = golpeQueEntra(m));) quitar(m, u, m.vivos.indexOf(g), false);
          if (m.vivos.length > quiero) quiero = m.vivos.length; else m.tDebe = null;
        } else if (m.vivos.length <= quiero) m.tDebe = null;
        while (m.vivos.length > quiero) {
          const cols = Math.max(1, Math.round(Math.sqrt(m.vivos.length * Sim.frente(u) / Math.max(1, Sim.fondo(u)))));
          let peor = -1; if (PAREJAS && lucha && !salto) for (let q = 0; q < m.vivos.length; q++) if ((m.vivos[q].nh || 0) > (peor < 0 ? 0 : m.vivos[peor].nh)) peor = q;
          const i = peor >= 0 ? peor : lucha ? Math.floor(Math.random() * Math.min(cols, m.vivos.length)) : Math.floor(Math.random() * m.vivos.length);
          if (PAREJAS) { const f = m.vivos[i]; if (f.du && LUCHA.asienta) LUCHA.asienta(f); releva(m, i, m.cols, salto); if (!salto) LUCHA.muere(f, Tv); if (!salto && entorno && entorno.golpe && f.nv < 2) entorno.golpe(f.x, f.z, 1.2 * TALLA, f.yaw || 0, 0.3); }   /* UNA-5: el que cae levanta polvo */
          else quitar(m, u, i, salto);
        }
        const F = m.F || Sim.frente(u), Df = Sim.fondo(u), c = Math.cos(pa), s = Math.sin(pa), yaw = yawDe(pa), n = m.vivos.length, roto = !vivo(u);
        m.abre = PAREJAS && !roto && u.forma === 'muro' && (lucha || cercaRival(u));
        /* trabados, el frente se queda como estaba al chocar: el que cae deja su hueco al de detrás y las hileras no se recolocan */
        if (PAREJAS && lucha && !roto && u.forma !== 'testudo') { m.tL = Tv; if (!m.cols || m.formaL !== u.forma) { m.trab = true; m.cols = columnas(m, u, n, Sim.frente(u), Df); m.trab = false; m.filas = Math.ceil(n / m.cols); m.F = Sim.frente(u); m.formaL = u.forma; } }
        else if (m.cols && (roto || u.forma !== m.formaL || Tv - m.tL > 6)) m.cols = m.F = m.filas = 0;
        if (PAREJAS) apartaDePicas(m, u, lucha && !roto, dt, salto);
        const tira = u.tirando >= 0, rapido = /^(elefantes|equites|numidas|jinetes|tesalios|general)$/.test(u.tropa);
        for (let i = 0; i < n; i++) {
          const f = m.vivos[i], [lx0, ly0, fila, su0] = sitio(m, u, i, n, F, Df), su = lucha && !roto ? su0 * 0.35 : su0, lx = lx0 + f.jx * su * 2,   /* BT2: trabados, las filas se aprietan (sin desorden de marcha) */ ly = ly0 - (m.atras || 0) + f.jy * su * 2 - (PAREJAS && lucha && !roto && fila > 0 && !f.sale && u.forma !== 'testudo' && u.forma !== 'falange' ? 0.7 * TALLA : 0);   /* la segunda fila deja sitio a los que pelean: si no, el cuento de la lanza le cruza el escudo */   /* LU1: sin la ola que mecía el bloque (Ale: «parece que se empujan») */
          const tx = px + lx * s + ly * c, ty = py - lx * c + ly * s, TX = tx, TZ = -ty;
          const k = salto || dt <= 0 ? (salto ? 1 : 0) : 1 - Math.exp(-dt * 5 * (f.marcha === 2 ? 0.7 + 0.6 * f.vr[0] : 1));   /* BT7: a la carrera, unos se adelantan y otros se retrasan */
          if (salto) f.px = null;
          const ox = f.x, oz = f.z; let ax = (TX - f.x) * k, az = (TZ - f.z) * k; const enPar = PAREJAS && lucha && !roto;
          if (enPar && dt > 0 && f.fila != null && !f.lucha) { const q = Math.hypot(ax, az), tope = dt * 2.1 * TALLA; if (q > tope) { ax *= tope / q; az *= tope / q; } }   /* a tomar el sitio de un caído se va andando */
          f.x += ax; f.z += az;
          const dx = f.x - ox, dz = f.z - oz, dd = Math.hypot(dx, dz), v = dt > 0 ? dd / dt : 0;
          f.ve = dt > 0 ? f.ve + (v - f.ve) * Math.min(1, dt * 4) : f.ve; if (salto) f.ve = 0;
          let yawM = yaw; const atras = dd > 1e-3 && (dx * Math.sin(yaw) + dz * Math.cos(yaw)) < -0.3 * dd;
          if (roto && dd > 1e-3) yawM = Math.atan2(dx, dz);
          f.yaw = salto ? yawM : mezclaAng(f.yaw, yawM, Math.min(1, dt * 4));
          f.marcha = f.ve < 0.35 || (lucha && !roto && u.orden !== 'retirar' && !(enPar && f.ve > 0.5)) ? 0 : enPar ? 1 : f.ve > (rapido ? 5 : f.marcha === 2 ? 1.95 : 2.15) ? 2 : 1;   /* BT2: trabados no corren en el sitio (el paso atrás de «apartar» no es una marcha) */
          f.roto = roto;
          if (f.marcha === 2) f.trota = f.ve / TALLA < (f.trota ? 2.5 : 2.2); else f.trota = true;   /* BT9: despacio, trote; deprisa, carrera */
          if (f.marcha) { const z = zancadaDe(f, conHierro(f) ? DE_HIERRO[pasoDe(f)] || pasoDe(f) : pasoDe(f)); f.fase += (atras ? -1 : 1) * dd / (z ? z * escN : f.marcha === 2 ? (rapido ? 2.4 : Math.max(1.75, Math.min(2.4, 1.1 + f.ve * 0.33))) : 1.5) / TALLA; }   /* BT9: cada paso avanza lo que anda el hombre: el pie no patina */
          f.fila = fila; if (!fila) f.sale = 0; f.lucha = lucha && (fila === 0 || (f.sale && fila === 1)) && !roto; f.apoya = lucha && fila > 0 && !roto; f.carga = !!u.carga; { const cT = u.forma === 'testudo' && Math.max(1, Math.min(n, Math.round(Math.sqrt(n * F / Math.max(1, Df))))); const q = cT ? i % cT : 0, en = cT && fila === Math.ceil(n / cT) - 1 ? n - fila * cT : cT; f.borde = !cT || en < 4 ? 0 : q === 0 ? -1 : q === en - 1 ? 1 : 0; } f.tira = tira && !roto; f.forma = u.forma; f.aguanta = u.orden === 'aguantar' || u.postura === 'escudos';
        }
      }
    }

    /* BT9: con qué paso va, y cuánto avanza en un ciclo (js/gfx/movimientos.js) */
    const pasoDe = f => f.marcha === 1 ? 'andar' : f.roto && tieneClip(f, 'huir') ? 'huir' : f.carga && tieneClip(f, 'carga') ? 'carga' : f.trota && tieneClip(f, 'trote') ? 'trote' : 'correr';
    const zancadaDe = (f, k) => { const m = mallas.get(f.key + f.lado), c = m && m.nv && m.nv[0].s.j.clips[k]; return c && c.zancada; };
    /* qué movimiento hace cada figura: [clip, valor, modo] con modo 'c' ciclo (fase), 'p' fracción del clip (0–1), 's' segundos */
    /* quien ya ha sacado la espada la conserva: ni al andar ni al esperar vuelve a tener el pilum en la mano (examen del 24/12: cambiaba de un cuadro a otro) */
    const conHierro = f => PAREJAS && f.hierro && !f.roto && !f.tira && tieneClip(f, 'paso_armado');
    const DE_HIERRO = { andar: 'paso_armado', trote: 'carga', correr: 'carga', quieto: 'guardia', quieto2: 'guardia2', quieto3: 'guardia' };
    function movimiento(f) {
      if (f.est === 0) { if (f.tira) f.hierro = false; else if ((f.lucha || f.apoya) && !LANCEROS.has(f.key)) f.hierro = true; }
      const r = ademan(f); if (DE_HIERRO[r[0]] && f.est === 0 && conHierro(f)) r[0] = DE_HIERRO[r[0]]; return r;
    }
    function ademan(f) {
      if (f.est === 1) { if (f.cae && tieneClip(f, f.cae)) return [f.cae, (Tv - f.t0) / clipDe(f, f.cae).dur, 'p']; }
      if (f.est === 1) { const k = f.marcha === 2 && tieneClip(f, 'caer5') ? 'caer5' : 'caer' + (1 + f.idx * 7 % (tieneClip(f, 'caer4') ? 4 : 3)); if (tieneClip(f, k)) return tieneClip(f, 'caer5') ? [k, Math.max(0, Tv - f.t0) * (0.9 + 0.25 * f.vr[0]), 's1'] : [k, (Tv - f.t0) / 1.9, 'p']; return ['morir', (Tv - f.t0) / 2.4, 'p']; }   /* UNA-5: la caída de la captura del muro */
      if (f.dPara) return ['cubrirse', PARADA_N, 'p'];
      if (PAREJAS && LUCHA && f.lucha) { const r = LUCHA.mov(f, Tv); if (r) return r; }
      if (PAREJAS && LUCHA && f.apoya && !f.lucha && !f.tira && !f.marcha && LUCHA.cede) { const r = LUCHA.cede(f); if (r) return r; }   /* se aparta, a pasos, del compañero que recula */
      if (PAREJAS && f.apoya && f.forma === 'falange' && f.fila < 3 && tieneClip(f, 'pica_baja')) { const q = ((Tv * f.ritmo + f.ph * 5) / 4.5) % 1; if (q < 0.25) return [f.vr[2] < 0.5 ? 'pica_baja' : 'pica_alta', q / 0.25, 'p']; }   /* la segunda y la tercera fila también dan por entre los de delante */
      if (PAREJAS && f.apoya && !f.tira && f.forma === 'muro' && !f.marcha && tieneClip(f, 'guardia2')) return detras(f);
      if (!PAREJAS) {
        if (f.anda && f.est===0 && !f.tira && tieneClip(f,f.pasoD) && (!f.lucha || !f.du?.rival || /^(guardia|rehace)$/.test(f.du.st))) {
          if(LUCHA&&f.lucha)LUCHA.mov(f,Tv);   /* conserva el acercamiento y la mirada al rival */
          f.lx=f.cab=f.lad=0;return [f.pasoD,f.faseD,'c'];
        }
        if (LUCHA && f.lucha) {
          const r = LUCHA.mov(f, Tv);
          if (r) return conCaptura(f, r);
          f.ox = f.oz = f.lx = 0; f.yawD = null;
          if(mods.cercano.perfil(S.man[f.m])) return ['guardia', Tv+f.ph, 's'];
        } else if (LUCHA) { f.ox = f.oz = 0; f.yawD = null; }
      }
      if (f.apoya && !f.tira && f.forma!=='falange' && tieneClip(f,'apoyo_lanza')) return ['apoyo_lanza', f.marcha?f.fase:Tv*.22+f.ph, 'c'];
      if (f.est === 0 && POSE_FORMA[f.forma]) { const k = POSE_FORMA[f.forma](f); if (conPose(f, k)) return f.marcha ? [k + '_andar', f.fase, 'c'] : [k, Tv + f.ph, 's']; }   /* UNA-5: testudo (agachados, muro delante y techo encima), muro hoplita y falange (js/gfx/testudo.js) */
      if (f.marcha && S.man[f.m].pila && !f.roto && tieneClip(f,'paso_armado')) return [f.marcha===2?'carga':'paso_armado', f.fase, 'c'];
      if (f.marcha === 2) return [pasoDe(f), f.fase, 'c'];
      if (f.marcha === 1) return ['andar', f.fase, 'c'];
      if (f.lucha) { const q = ((Tv * f.ritmo + f.ph) / 2.2) % 1; return q < 0.45 ? ['golpear', q / 0.45, 'p'] : q < 0.75 ? ['cubrirse', (q - 0.45) / 0.3 * PARADA_N, 'p'] : ['guardia', Tv + f.ph, 's']; }
      if (S.fase === 'fin' && S.resultado && !f.roto && f.lado === (S.resultado.como === 'victoria' ? 0 : 1) && f.vr[1] < 0.75 && tieneClip(f, 'celebra')) return ['celebra', Tv * (0.85 + 0.3 * f.vr[2]) + f.ph, 's'];   /* BT9: los que ganan lo celebran */
      if (PAREJAS && f.apoya && !f.tira && tieneClip(f, 'guardia2')) return detras(f);   /* las filas de atrás esperan su turno en guardia: no empujan al aire */
      if (f.apoya && !f.tira && tieneClip(f, 'empuja')) {   /* BT9 */
        const q = ((Tv * f.ritmo + f.ph * 5) / (f.fila === 1 ? 6 : 9)) % 1; return f.fila < 3 && q < 0.5 ? ['empuja', Tv + f.ph, 's'] : [q < 0.75 ? 'guardia2' : 'guardia', Tv + f.ph, 's'];
      }
      if (f.apoya && !f.tira && tieneClip(f, 'guardia1')) {   /* BT7: las filas de atrás también están en la lucha: en guardia, se cubren y empujan */
        const q = ((Tv * f.ritmo + f.ph * 5) / (f.fila === 1 ? 5 : 8)) % 1;
        return q < 0.3 ? ['cubre', Tv + f.ph, 's'] : f.fila < 3 && q < 0.55 ? ['empujeA', (q - 0.3) / 0.25, 'p'] : [LANCEROS.has(f.key) ? 'guardia1' : 'guardia', Tv + f.ph, 's'];
      }
      if (f.tira) { const q = ((Tv * f.ritmo + f.ph) / 2.8) % 1; return q < 0.62 ? ['lanzar', q / 0.62, 'p'] : [f.vq, Tv + f.ph, 's']; }
      if (f.forma === 'testudo' || f.forma === 'muro') return ['cubrirse', PARADA_N, 'p'];
      if (f.aguanta || f.dGuardia) return [f.vr[3] < 0.4 && tieneClip(f, 'guardia2') ? 'guardia2' : 'guardia', Tv + f.ph, 's'];
      return [f.vq, Tv + f.ph, 's'];
    }
    /* UNA-5 · el duelo de la primera fila con la captura real del muro (movimientos_ob, js/gfx/testudo.js anadeMocap): lanzada alta o baja, cubrirse,
       encajar y empujón. js/gfx/lucha.js sigue llevando el duelo (fases y tiempos); aquí solo se cambia el movimiento que se ve. Fuera con ?duelo=0 */
    /* lo que necesita la lucha en pareja (js/gfx/lucha-parejas.js) de cada movimiento: cuánto dura, cuándo da y hasta dónde llega */
    const CLIPS = new Map();
    /* las filas de detrás de la lucha: en guardia y vivas. La segunda amaga por el hueco, y la que lleva lanza da por encima del hombro del de delante */
    function detras(f) {
      const D = f.fila === 1 ? 4.6 : 7.5, w = (Tv * f.ritmo + f.ph * 5) / D, q = w % 1, n = (Math.floor(w) * 7 + f.idx * 3) % 5, g = Tv + f.ph;
      if (q < 0.99 / D) { if (f.fila === 1 && LANCEROS.has(f.key) && n < 3) return ['estoca_alta', q * D, 'p']; if (n === 3) return ['aguanta', q * D, 'p']; if (f.fila < 3 || n === 0) return ['tantea', q * D, 'p']; }
      return [((f.vr[2] < 0.5) === (q < 0.6)) ? 'guardia' : 'guardia2', g, 's'];
    }
    function clipDe(f, k) {
      const q = f.key + f.lado + k; if (CLIPS.has(q)) return CLIPS.get(q);
      const m = mallas.get(f.key + f.lado), c = m && m.nv && m.nv[0].s.j.clips[k], r = c ? { dur: (c.n - 1) / c.fps, llega: c.llega, alcance: c.alcance, frente: c.frente, zancada: c.zancada } : null; if (m) CLIPS.set(q, r); return r;
    }
    const tieneClip = (f, k) => { const m = mallas.get(f.key + f.lado); return !!(m && m.nv && m.nv[0].s.j.clips[k]); };
    const suaveU = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
    function conCaptura(f, r) {
      const d = f.du; if (!d) return r; if (tieneClip(f, 'estoca_alta')) return conGolpes(f, d);   /* BT9; BT11: también los de lanza y la falange */
      if (!tieneClip(f, 'lanzada1')) return r;
      if (!LANCEROS.has(f.key) && (d.st === 'arma' || d.st === 'armaB' || d.st === 'golpe' || d.st === 'recupera' || d.st === 'para' || d.st === 'guardia' || d.st === 'rehace')) return r;   /* BT7: con espada, los golpes de espada (la captura es de lanza) */
      const u = Math.max(0, Math.min(1, (Tv - d.t0) / (d.dur || 0.3))), bajo = d.alt === 'bajo', L = bajo && tieneClip(f, 'lanzada2') ? 'lanzada2' : 'lanzada1', A = bajo ? 0.5 : 0.6, G = 0.9, ph = f.ph || 0;
      switch (d.st) {
        case 'arma': case 'armaB': f.lx *= 0.3; return [L, A * suaveU(u), 'p'];
        case 'golpe': f.lx *= 0.3; return [L, A + (G - A) * u, 'p'];
        case 'recupera': f.lx *= 0.3; return [L, G + (1 - G) * u, 'p'];
        case 'carga': return ['empujeA', 0.25 * suaveU(u), 'p'];
        case 'empuje': return ['empujeA', 0.25 + 0.35 * u, 'p'];
        case 'para': return ['cubre', Tv + ph, 's'];
        case 'encaja': return ['encaja', u, 'p'];
        case 'tambalea': return [tieneClip(f, 'encaja2') ? 'encaja2' : 'encaja', u, 'p'];
        default: return ['guardia1', Tv + ph, 's'];
      }
    }
    /* BT9 · los golpes nuevos (js/gfx/movimientos.js): duran 1 s con los tiempos del duelo: arma hasta 0,34, dentro hasta 0,58, recoge hasta 1. El cuerpo ya
       se echa y da el paso él solo: de la matriz solo queda algo de avance. Quien para, lo hace arriba o abajo según venga el golpe */
    function conGolpes(f, d) {
      const u = Math.max(0, Math.min(1, (Tv - d.t0) / (d.dur || 0.3))), ph = f.ph || 0; f.cab = 0; f.lad *= 0.4;
      if ((d.st === 'arma' || d.st === 'armaB' || d.st === 'carga') && d.gt !== d.t0) {
        const g=d.rival;
        d.gt=d.t0;d.turno=(d.turno||0)+1;
        d.gk=d.st==='carga'?'escudazo':mods.cercano.gesto(S,S.man[f.m],S.man[g.m],(f.idx+g.idx)%3,d.turno)
          || (d.alt==='bajo'?'estoca_baja':(d.turno+f.idx)%2?'tajo':'estoca_alta');
        if(d.contra){d.gk=d.alt==='bajo'?'estoca_baja':'estoca_alta';d.contra=false;}
        if(d.st!=='carga')d.alt=d.gk==='estoca_baja'?'bajo':'alto';
        const hueco=f.px!=null&&g.px!=null?Math.hypot(f.px-g.px,f.pz-g.pz):
          Math.hypot(f.x+(f.fx||0)-g.x-(g.fx||0),f.z+(f.fz||0)-g.z-(g.fz||0))-(d.acer||0)-(g.du?.acer||0);
        d.tope=mods.cercano.extension(S.man[f.m],d.gk,hueco/(escN*TALLA*f.talla)-.42);
      }
      let k = d.gk || 'estoca_baja'; const emp = k === 'escudazo';
      switch (d.st) {
        case 'arma': case 'armaB': f.lx *= 0.3; return [k, .34*(.4*u+.6*suaveU(u)), 'p'];
        case 'golpe': if (emp) k = d.gk = d.alt === 'bajo' ? 'estoca_baja' : 'estoca_alta'; f.lx *= 0.3; return [k, 0.34 + ((d.tope||.58)-.34) * suaveU(u/.78), 'p'];
        case 'carga': f.lx *= 0.4; return ['escudazo', 0.22 * u / 0.9, 'p'];
        case 'empuje': f.lx *= 0.45; return ['escudazo', (0.22 + 0.26 * u) / 0.9, 'p'];
        // El tajo sigue su arco de salida. Fundir desde el último apoyo
        // hasta la recogida del clip evita rebobinar la preparación.
        case 'recupera': f.lx *= 0.3; return emp ? ['escudazo', (0.48 + 0.42 * u) / 0.9, 'p'] : [k, .58+.42*(u+.17*Math.sin(Math.PI*u)), 'p'];
        case 'para': { const g = d.rival && d.rival.du; f.lx *= 0.6; return [g && g.alt === 'bajo' ? 'para_baja' : 'para_alta', u, 'p']; }
        case 'encaja': f.lx *= 0.7; return ['encaja', u, 'p'];
        case 'tambalea': return ['tambalea', u, 'p'];
        // El hoplita golpea por encima del hombro. Trabado, no baja la lanza entre golpes: al bajarla barría a sus vecinos.
        default: return [f.vr[3] < 0.4 && f.key !== 'hoplitas' && f.key !== 'sagrada' ? 'guardia2' : 'guardia', Tv + ph, 's'];
      }
    }
    const LANCEROS = new Set(['hoplitas', 'sagrada', 'falange']);
    const TESTUDO_JUNTO = !/[?&]testudo=0/.test(location.search);
    const conPose = (f, k) => { const m = mallas.get(f.key + f.lado); return !!(TESTUDO_JUNTO && m && m.nv && m.nv[0].s.j.clips[k]); };
    /* UNA-5: la postura de cada fila en las formaciones cerradas, y lo juntos que van (ancho y fondo por hombre, en tallas) */
    const POSE_FORMA = { testudo: f => !f.fila ? 'testudo_muro' : f.borde < 0 ? 'testudo_izq' : f.borde > 0 ? 'testudo_der' : 'testudo_techo', muro: f => f.fila < 2 ? 'muro_frente' : 'muro_atras', falange: f => f.fila < 5 ? 'falange_baja' : 'falange_alta' };
    const JUNTOS = { testudo: [0.64, 0.72], muro: [0.66, 0.78], falange: [0.72, 0.85] };
    const VIEJO = { quieto: 'idle', quieto2: 'idle', quieto3: 'idle', guardia: 'idle', andar: 'walk', correr: 'run', golpear: 'attack_melee', cubrirse: 'attack_melee', lanzar: 'attack_ranged', morir: 'death', encajar: 'idle' };

    /* 24/12 · SOMBRA DE VERDAD (Ale: «que se vea como un videojuego real»): los hombres de cerca (niveles 0 y 1) echan su propia sombra, con su forma y su
       gesto, y se hacen sombra unos a otros. Un solo mapa que sigue a lo que mira la cámara. Los de lejos siguen con el círculo. Si el PC no da
       (resolucion() ha tenido que bajar), se apaga sola. ?sombras=0 la quita */
    const SOMBRA = { si: !/[?&]sombras=0/.test(location.search), puesta: false, r: 0 };
    function ponSombra() {
      const c = SOMBRA; if (!c.si || !entorno || !entorno.sol) return;
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, n = 0;
      for (const f of figs) if (f.nv < 2 && f.est !== 2 && f.dc < 60 * TALLA) { const x = f.x + (f.ox || 0), z = f.z + (f.oz || 0); if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; n++; }
      const on = n > 0 && escRes > 0.85; if (on !== c.puesta) { c.puesta = on; entorno.sol.castShadow = on; for (const m of mallas.values()) if (m.nv) m.nv.forEach((t, k) => { if (k < 2) { t.malla.castShadow = on; t.malla.receiveShadow = on; t.s.mat.needsUpdate = true; } }); }
      if (!on) return;
      const sol = entorno.sol, sh = sol.shadow, r = Math.min(34 * TALLA, Math.ceil((Math.max(x1 - x0, z1 - z0) / 2 + 3 * TALLA) / 6) * 6), cx = Math.max(Math.min((x0 + x1) / 2, 1e6), -1e6), cz = (z0 + z1) / 2;
      if (r !== c.r) { c.r = r; Object.assign(sh.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 400 }); sh.camera.updateProjectionMatrix(); sh.radius = 2; sh.bias = -0.0006; sh.normalBias = 0.03; }
      const q = 2 * r / 2048 * 8, X0 = Math.round(cx / q) * q, Z0 = Math.round(cz / q) * q;   /* a saltos de unos pocos puntos: el borde no tiembla al mover la cámara */
      if (!sol.target.parent) escena.add(sol.target); sol.target.position.set(X0, 0, Z0); sol.position.copy(entorno.SOL).multiplyScalar(200); sol.position.x += X0; sol.position.z += Z0; sol.target.updateMatrixWorld();
    }
    function niveles() {
      if (window.__mn && window.__mn.plano) window.__mn.plano(camara, S.t);   /* la grabadora (gobierno/graba-lucha.mjs) pone aquí su cámara: antes de elegir el detalle de cada hombre */
      const kpx = alto / (2 * Math.tan(camara.fov * Math.PI / 360)), cp = camara.position, h = altoN * TALLA, cuenta = [[], []];
      // En la cámara a ras de suelo, un soldado que pasa entre el objetivo
      // y la pareja puede tapar el plano entero. Recortar únicamente ese
      // primer término, conservando el combate y los efectivos del simulador.
      const toma=seguirChoque&&tomaChoque;
      const dx=OFL.x-cp.x,dz=OFL.z-cp.z,largo=Math.hypot(dx,dz)||1;
      for (const f of figs) {
        if (f.est === 2) continue;
        const x=f.px??f.x,z=f.pz??f.z;
        const d = Math.max(0.1, Math.hypot(x - cp.x, h / 2 - cp.y, z - cp.z)), px = h * kpx / d;
        let nv = px >= UMBRAL_N[0] ? 0 : px >= UMBRAL_N[1] ? 1 : px >= UMBRAL_N[2] ? 2 : 3;
        const mg = PAREJAS ? 2.4 * TALLA * kpx / d / alto : 0; V3.set(x, h / 2, z).project(camara);
        f.noVe = V3.z > 1 || Math.abs(V3.x) > 1.12 + mg || Math.abs(V3.y) > 1.2 + mg;   /* de cerca, medio hombre se ve aunque su centro esté fuera */
        if(toma&&f!==toma.f&&f!==toma.g){
          const delante=((x-cp.x)*dx+(z-cp.z)*dz)/largo;
          const lateral=Math.abs((x-cp.x)*dz-(z-cp.z)*dx)/largo;
          const margen=f.ocluye ? .18 : 0;
          f.ocluye=delante>-.45&&delante<largo-.55+margen&&
            lateral<.85+Math.min(3,largo*.47)*delante/largo+margen;
          if(f.ocluye)f.noVe=true;
        }else f.ocluye=false;
        if (f.noVe) nv = 3;   /* BT7: el que no cabe en la pantalla ni se dibuja */
        f.nv = nv; f.dc = d; if (nv < 2) cuenta[nv].push(f);
      }
      for (let k = 0; k < 2; k++) if (cuenta[k].length > TOPE_N[k]) { cuenta[k].sort((p, q) => p.dc - q.dc); for (let i = TOPE_N[k]; i < cuenta[k].length; i++) { cuenta[k][i].nv = k + 1; if (k === 0) cuenta[1].push(cuenta[k][i]); } }
    }
    /* CG8a: de lejos, las figuras crecen algo (hasta +40 % a 650 m): el bloque se lee como hombres y no como hormigas (licencia de vista) */
    const FUNDE = 0.2, FUNDE_K = { para_alta: 0.07, para_baja: 0.07, encaja: 0.06, tambalea: 0.07, escudazo: 0.12, caer1: 0.12, caer2: 0.12, caer3: 0.12, caer4: 0.12, caer5: 0.16, muere1: 0.08, muere2: 0.08, muere3: 0.08, aparta: 0.08, aguanta: 0.09, esquiva: 0.1, estoca_alta: 0.18, estoca_baja: 0.18, tajo: 0.18, reves: 0.18, corte_pierna: 0.18, garganta: 0.18, entra_alta: 0.12, entra_baja: 0.12, doble: 0.14, trote: 0.3, correr: 0.3, carga: 0.3, andar: 0.3 };   /* s de batalla que dura el fundido entre dos movimientos */
    const lejos = f => 1 + 0.4 * Math.max(0, Math.min(1, ((f.dc || 0) - 150) / 500));
    let tvContactos=0,nContactos=0;
    /* El sitio que se dibuja (f.px, f.pz) va detrás del sitio que le toca. Las bajas, los relevos y el encuentro de dos bloques cambian
       ese sitio de golpe; el soldado llega andando. Solo es aspecto: el simulador no lo lee */
    /* La física puede apartar a uno medio metro de un golpe cuando se le cruza otro: se le ve ir andando, no saltar */
    function suaviza(dt) {
      for (const f of figs) { const c = f._fc; if (!c || c.fuera) { f.vfx = f.fx || 0; f.vfz = f.fz || 0; continue; }
        if (f.vfx == null || f.est !== 0) { if (f.vfx == null) { f.vfx = c.fx; f.vfz = c.fz; } }   /* el caído se queda donde cayó */
        else { const dx = c.fx - f.vfx, dz = c.fz - f.vfz, l = Math.hypot(dx, dz), k = l > 1e-5 ? Math.min(1, 1.4 * TALLA * dt / l) : 1; f.vfx += dx * k; f.vfz += dz * k; }
        f.fx = f.vfx; f.fz = f.vfz; }
    }
    function andar(f,x,z,yaw,dt){
      if(PAREJAS){f.px=x;f.pz=z;f.yw=yaw;f.sx=f.sz=0;return;}   /* la lucha en pareja ya lleva a cada hombre andando a su sitio */
      if(f.px==null){f.px=x;f.pz=z;f.yw=yaw;f.sx=f.sz=0;return;}
      if(f.est===1){f.px=x+f.sx;f.pz=z+f.sz;return;}   /* el caído se queda donde luchaba */
      const dx=x-f.px,dz=z-f.pz,l=Math.hypot(dx,dz),trabado=f.lucha||f.apoya;
      // Medir el paso con lo que avanzó de verdad en el fotograma anterior.
      // Quien está bloqueado por un compañero espera en guardia.
      const vx=f.qx==null?0:f.px-f.qx,vz=f.qx==null?0:f.pz-f.qz;f.qx=f.px;f.qz=f.pz;
      if(l>45){f.px=x;f.pz=z;}
      else if(l>1e-4){
        const v=(trabado?Math.min(3,1.1+Math.max(0,l-.8)*.9):8)*TALLA;
        const k=Math.min(trabado?1-Math.exp(-dt*7):1,v*dt/l);
        f.px+=dx*k;f.pz+=dz*k;
      }
      if(dt>0){
        const m=Math.hypot(vx,vz),del=(vx*Math.sin(f.yw)+vz*Math.cos(f.yw))/(m||1);
        f.vd=(f.vd||0)+(m/dt-(f.vd||0))*Math.min(1,dt*8);
        // De lado se camina en guardia. De frente o hacia atrás, con el paso armado.
        f.anda=trabado&&Math.abs(del)>.7&&f.vd>(f.anda?.5:.85)*TALLA&&l>(f.anda?.2:.55);
        const paso=f.vd>2.1*TALLA&&tieneClip(f,'carga')?'carga':'paso_armado';
        if(f.anda){f.pasoD=paso;f.faseD=(f.faseD??f.ph)+(del<0?-1:1)*m/((zancadaDe(f,paso)||1.1)*escN*TALLA*f.talla);}
      }
      const g=Math.atan2(Math.sin(yaw-f.yw),Math.cos(yaw-f.yw));f.yw+=Math.max(-dt*5,Math.min(dt*5,g));
      f.sx=f.px-x;f.sz=f.pz-z;
    }
    function pintarFiguras() {
      for (const m of mallas.values()) if (m.nv) for (const t of m.nv) t.limpiar();
      niveles(); ponSombra();
      const sm = sombras.instanceMatrix.array, dtC=Math.max(0,Math.min(.1,Tv-tvContactos)), enContacto=[];nContactos++;
      for (const f of figs) {
        const m = mallas.get(f.key + f.lado), q = f.idx * 16;
        if (!m || f.est === 2) { for (let k = 0; k < 16; k++) sm[q + k] = 0; if (m && !m.nv) { const a = m.malla.instanceMatrix.array; for (let k = 0; k < 16; k++) a[f.slot * 16 + k] = 0; } continue; }
        const [clip, val, modo] = movimiento(f);
        const du = !!(LUCHA && f.lucha && f.est === 0), cae = !!(LUCHA && f.est === 1), yaw0 = (du || cae) && f.yawD != null ? f.yawD : f.yaw;   /* UNA-1: en duelo, mira a su rival y se le acerca; el que cae, cae donde luchaba */
        andar(f,f.x+(f.fx||0)+(du||cae||PAREJAS?f.ox||0:0),f.z+(f.fz||0)+(du||cae||PAREJAS?f.oz||0:0),yaw0,dtC);
        if (f.noVe && m.nv && !f.tira) {
          f.clA = null; for (let k = 0; k < 16; k++) sm[q + k] = 0;
          if(!PAREJAS&&f.est===0&&f.dc<25&&(f.lucha||f.apoya)){
            contactos.presencia(f.idx,f.px,f.pz,escN*f.talla*TALLA,f.nCon!==nContactos-1);
            f.nCon=nContactos;enContacto.push(f);
          }
          continue;
        }
        let a, o, sc;
        if (m.nv) {
          const tr = m.nv[f.nv], ii = tr.sig(); if (ii < 0) continue; a = tr.malla.instanceMatrix.array; o = ii * 16; sc = escN * (f.forma === 'testudo' ? 1 : f.talla) * TALLA * lejos(f);   /* en testudo, todos a la misma altura: si no, el techo se cruza */
          const k0 = clip === 'lanzar' && tr.s.j.clips.lanzar2 && ((tr.s.j.muestra || {}).lanzar2 || []).length === 3 ? 'lanzar2' : clip;      /* lanzamiento nuevo (pilum, jabalina, venablo): quien lo trae lo usa; el hondero sigue con el suyo */
          const k = tr.s.j.clips[k0] ? k0 : 'quieto', cl = tr.s.j.clips[k], dur = (cl.n - 1) / cl.fps, tt = modo === 's' ? val : modo === 's1' ? Math.min(dur, val) : modo === 'c' ? (val - Math.floor(val)) * dur : Math.min(1, Math.max(0, val)) * dur;
          tr.vars(ii, f.vr); tr.pose(ii, k, tt, tr.muestra(k, tt) + 256 * (f.her || 0));
          if (f.nv < 3) {   /* BT7: al cambiar de movimiento, un fundido corto en vez de un salto */
            if (f.clA !== k || f.nvA !== f.nv) { f.tFu = f.nvA === f.nv && f.cuA != null ? Tv : -9; f.deC = f.cuA; f.deV = f.cuV || 0; f.deF = f.cuF; f.clA = k; f.cuT = null; f.nvA = f.nv; }
            let w = (Tv - f.tFu) / (FUNDE_K[k] || FUNDE); const cu = tr.cuadro(ii);
            { const q = f.cuT != null && Tv > f.cuT ? (cu - f.cuU) / (Tv - f.cuT) : -1; if (q >= 0 && q < 90) f.cuV = q; else if (f.cuT == null) f.cuV = 0; f.cuU = cu; f.cuT = Tv; }
            if(!PAREJAS&&f.lucha&&f.du?.st==='recupera'&&k===f.du.gk&&k!=='escudazo'){
              const t=(Tv-f.du.t0)/f.du.dur;
              if(t<.34){
                const apoyo=cl.ini+Math.round((cl.n-1)*(f.du.tope||.58));
                tr.funde(ii,apoyo,suaveU(t/.34));w=1;
              }
            }
            if (w >= 0 && w < 1) tr.funde(ii, Math.min(f.deF, f.deC + f.deV * (Tv - f.tFu)), w * w * (3 - 2 * w));   /* 24/12: el gesto que se deja sigue andando mientras entra el nuevo: no se congela */
            if (!(w >= 0 && w < 0.6)) { f.cuA = cu; f.cuF = cl.ini + cl.n - 1; }
          } else f.clA = null;
          if (tr.mov) tr.mov(ii, 0, f.marcha ? f.ve / TALLA : 0);   /* UNA-2: la capa se queda atrás al andar */
          if (pila) { const su = k === 'lanzar2' ? SOLD.soltarDe(tr.s) : null; if (su != null && f.tl != null && f.tl < su && tt >= su && f.dc < 160) tirarPila(f, sc); f.tl = su != null ? tt : null; }   /* PIL3: suelta el arma: vuela */
        } else {
          a = m.malla.instanceMatrix.array; o = f.slot * 16; sc = UNIT_SCALE * TALLA * lejos(f);
          const Cl = m.u.clips, cl = Cl[VIEJO[clip]] || Cl.attack_melee || Cl.idle;
          m.fr.array[f.slot] = !cl ? 0 : modo === 'c' ? cl.start + Math.min(cl.frames - 1, Math.floor((val - Math.floor(val)) * cl.frames)) : modo === 'p' ? frameOnce(cl, Math.min(1, Math.max(0, val)) * cl.dur) : frameOf(cl, val);
        }
        const yw = f.yw;
        const c = Math.cos(yw), s = Math.sin(yw), lx = du ? f.lx || 0 : 0, px = f.px + s * lx, pz = f.pz + c * lx;
        if (du && (f.cab || f.lad)) {   /* UNA-1: el cuerpo se inclina al golpear y al encajar (giro sobre los pies) */
          const cp = Math.cos(f.cab || 0), sp = Math.sin(f.cab || 0), cr = Math.cos(f.lad || 0), sr = Math.sin(f.lad || 0);
          const Ux = s * sp, Uy = cp, Uz = c * sp, Fx = s * cp, Fy = -sp, Fz = c * cp;      /* arriba y delante tras inclinarse */
          const Rx = c * cr - Ux * sr, Ry = -Uy * sr, Rz = -s * cr - Uz * sr, Vx = Ux * cr + c * sr, Vy = Uy * cr, Vz = Uz * cr - s * sr;
          a[o] = Rx * sc; a[o + 1] = Ry * sc; a[o + 2] = Rz * sc; a[o + 3] = 0; a[o + 4] = Vx * sc; a[o + 5] = Vy * sc; a[o + 6] = Vz * sc; a[o + 7] = 0;
          a[o + 8] = Fx * sc; a[o + 9] = Fy * sc; a[o + 10] = Fz * sc; a[o + 11] = 0;
        } else {
          a[o] = c * sc; a[o + 1] = 0; a[o + 2] = -s * sc; a[o + 3] = 0; a[o + 4] = 0; a[o + 5] = sc; a[o + 6] = 0; a[o + 7] = 0;
          a[o + 8] = s * sc; a[o + 9] = 0; a[o + 10] = c * sc; a[o + 11] = 0;
        }
        a[o + 12] = px; a[o + 13] = 0; a[o + 14] = pz; a[o + 15] = 1;
        if(!PAREJAS&&m.nv&&f.est===0&&f.dc<90&&(f.lucha||f.apoya||f.dc<12&&oficial!=null)) {
          contactos.agregar(f.idx,m.nv[f.nv],o/16,!f.tira,sm,f.dc<20,f.nCon!==nContactos-1&&(f.dc>12||f.nVio!==nContactos-1),!!f.anda||f.marcha>0,!f.lucha&&!f.apoya);
          f.nCon=nContactos;enContacto.push(f);
        }
        f.nVio=nContactos;
        const e0 = (f.est === 0 ? (m.nv ? 1 : 1.5) : 1.15) * TALLA * lejos(f);   /* CG8a: el caído deja su mancha en el suelo */
        const e = SOMBRA.puesta && f.nv < 2 && m.nv ? e0 * 0.5 : e0;   /* con sombra de verdad, el círculo se queda en el roce de los pies con el suelo */
        sm[q] = e; sm[q + 1] = 0; sm[q + 2] = 0; sm[q + 3] = 0; sm[q + 4] = 0; sm[q + 5] = 1; sm[q + 6] = 0; sm[q + 7] = 0; sm[q + 8] = 0; sm[q + 9] = 0; sm[q + 10] = e; sm[q + 11] = 0; sm[q + 12] = px; sm[q + 13] = 0.03; sm[q + 14] = pz; sm[q + 15] = 1;
      }
      if(!PAREJAS)contactos.resolver(dtC);tvContactos=Tv;
      for(const f of enContacto){const c=contactos.desplazamiento(f.idx);if(c){f.px+=c.dx;f.pz+=c.dz;f.sx+=c.dx;f.sz+=c.dz;}}
      for (const m of mallas.values()) { if (m.nv) { for (const t of m.nv) t.sube(); continue; } m.malla.instanceMatrix.needsUpdate = true; m.fr.needsUpdate = true; }
      sombras.instanceMatrix.needsUpdate = true;
      if (pila && FF) { pila.malla.count = FF.pintaArmas(pila.malla.instanceMatrix.array, pila.malla.instanceMatrix.count, TALLA); pila.malla.instanceMatrix.needsUpdate = true; }   /* FI4: los de la física */
      else if (pila) pila.paso(Tv);
    }
    /* PIL3: el pilum que suelta f vuela hacia un hombre de la tropa a la que tira Solo se ve: las bajas
       las da el simulador. La mitad se hinca en el suelo cerca del blanco y se queda unos segundos; la otra mitad da en él y desaparece. */
    function tirarPila(f, sc) {
      let b = null;
      { const u = S.man[f.m], t = u && u.tirando >= 0 ? mans[u.tirando] : null; if (t && t.vivos.length) b = t.vivos[Math.floor(Math.random() * t.vivos.length)]; }
      if (!b) return;
      if (FF) { const sx = Math.sin(f.yaw), sz = Math.cos(f.yaw), x0 = f.x + (f.fx || 0) - sz * 0.2 * sc + sx * 0.35 * sc, z0 = f.z + (f.fz || 0) + sx * 0.2 * sc + sz * 0.35 * sc, bx = b.x + (b.fx || 0) + (Math.random() - 0.5) * 2 * TALLA, bz = b.z + (b.fz || 0) + (Math.random() - 0.5) * 2 * TALLA;
        FF.lanza(f.key === 'velites' ? 'jabalina' : 'pilum', f, [x0, 1.75 * sc, z0], [bx, 1.1 * TALLA, bz], Math.max(0.5, Math.hypot(bx - x0, bz - z0) / 19)); return; }   /* FI4: lo resuelve la física */
      const fx = Math.sin(f.yaw), fz = Math.cos(f.yaw), x0 = f.x - fz * 0.2 * sc + fx * 0.35 * sc, z0 = f.z + fx * 0.2 * sc + fz * 0.35 * sc, y0 = 1.75 * sc;   /* la mano derecha, sobre el hombro */
      const dx = b.x - x0, dz = b.z - z0, dh = Math.hypot(dx, dz) || 1, ux = dx / dh, uz = dz / dh;
      if (Math.random() < 0.5) { const r = (Math.random() - 0.5) * 3 * TALLA, w = (Math.random() - 0.5) * 2 * TALLA; pila.lanza(x0, y0, z0, b.x + ux * r - uz * w, 0, b.z + uz * r + ux * w, Tv, true); }
      else pila.lanza(x0, y0, z0, b.x - ux * 0.45 * TALLA, 1.15 * TALLA, b.z - uz * 0.45 * TALLA, Tv, false);
    }

    /* ---------- rectángulos en el suelo, fantasmas y flecha ---------- */
    const MT = new THREE.Matrix4(), QT = new THREE.Quaternion(), PT = new THREE.Vector3(), ST = new THREE.Vector3(), YT = new THREE.Vector3(0, 1, 0), CT = new THREE.Color();
    const C_PROPIO = new THREE.Color('#e0483a'), C_RIVAL = new THREE.Color(COLOR[1]).lerp(new THREE.Color('#ffffff'), 0.3), C_SEL = new THREE.Color('#ffd76a'), C_ROTO = new THREE.Color('#77716a');
    function rect(malla, i, x, y, a, F, Df, h) { PT.set(x, h, -y); QT.setFromAxisAngle(YT, yawDe(a)); ST.set(F + 3, 1, Df + 3); MT.compose(PT, QT, ST); malla.setMatrixAt(i, MT); }
    let encima = -1;          /* BT7: el manípulo bajo el ratón */
    let arrastre = null;      /* { dx, dy, a } mientras se arrastra una orden */
    function pintarSuelo() {
      rects.visible = fantasmas.visible = oficial==null;
      const al = Math.max(0, Math.min(1, acum / PASO));
      for (const u of S.man) {
        const p0 = previo[u.id] || u, fuera = u.estado === 'fuera' || u.estado === 'caida' || !(sel.includes(u.id) || u.id === encima || (u.lado === 0 && (desp || S.pausa)));   /* BT7: en marcha, solo el elegido y el que está bajo el ratón */
        rect(rects, u.id, p0.x + (u.x - p0.x) * al, p0.y + (u.y - p0.y) * al, mezclaAng(p0.a, u.a, al), fuera ? 0 : Sim.frente(u), fuera ? 0 : Sim.fondo(u), sel.includes(u.id) ? 0.09 : 0.06);
        if (fuera) { ST.set(0, 0, 0); MT.compose(PT, QT, ST); rects.setMatrixAt(u.id, MT); }
        CT.copy(sel.includes(u.id) ? C_SEL : !vivo(u) ? C_ROTO : u.lado === 0 ? C_PROPIO : C_RIVAL); if (!sel.includes(u.id)) CT.multiplyScalar(0.8); rects.setColorAt(u.id, CT);
      }
      rects.instanceMatrix.needsUpdate = true; if (rects.instanceColor) rects.instanceColor.needsUpdate = true;
      let n = 0; flecha.visible = false;
      if (arrastre && arrastre.linea) { for (const q of arrastre.linea) { const u = S.man[q.id]; rect(fantasmas, n++, q.x, q.y, q.a, Sim.frente(u), Sim.fondo(u), 0.12); } }   /* BT7: el frente que se está dibujando */
      else if (arrastre) {
        let cx = 0, cy = 0; const us = sel.map(i => S.man[i]); for (const u of us) { cx += u.x / us.length; cy += u.y / us.length; }
        for (const u of us) rect(fantasmas, n++, u.x + arrastre.dx, u.y + arrastre.dy, arrastre.a, Sim.frente(u), Sim.fondo(u), 0.12);
        const L = Math.hypot(arrastre.dx, arrastre.dy);
        if (L > 2) { flecha.visible = true; flecha.position.set(cx + arrastre.dx, 0.11, -(cy + arrastre.dy)); flecha.rotation.set(0, Math.atan2(-arrastre.dx, arrastre.dy), 0); flecha.scale.set(2.2, 1, L); }
      } else for (const i of sel) { const u = S.man[i]; if (u.dest && vivo(u) && Math.hypot(u.dest.x - u.x, u.dest.y - u.y) > 4) rect(fantasmas, n++, u.dest.x, u.dest.y, u.dest.a !== undefined ? u.dest.a : u.a, Sim.frente(u), Sim.fondo(u), 0.12); }
      fantasmas.count = n; fantasmas.instanceMatrix.needsUpdate = true;
      pintarFlechas(al);
    }
    /* UNA-3a/3b: la flecha de lo que hace cada manípulo tuyo y, punteadas, las de lo que hará después. Dorada = marchar, roja = cargar,
       verde = rehacerse; las pendientes: blanca «cuando acabes», azul «si resisten», ámbar «si flaquean». Las del elegido, más vivas */
    const C_FL = { mover: '#ffd76a', cargar: '#ff5a43', rehacer: '#8fe07a', retirar: '#9fc4ff', siempre: '#f4efe2', resisten: '#7cc8ff', flaquean: '#ffb347' };
    const CF = {}; for (const k in C_FL) CF[k] = new THREE.Color(C_FL[k]);
    let nT = 0, nP = 0; const listaFl = [];
    function unaFlecha(x0, y0, x1, y1, col, punteada, viva) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 3) return;
      const k = Math.max(0.22, cam.d / 240), ux = dx / L, uy = dy / L, ry = Math.atan2(-dx, dy), hp = Math.min(6 * k, Math.max(3, L * 0.3)), an = (punteada ? 1.3 : 1.7) * k;   /* de lejos, más gruesas: se leen igual */
      CT.copy(col); if (!viva) CT.multiplyScalar(0.62);
      const y = 0.13 + (viva ? 0.01 : 0), cuerpo = L - hp;
      const tramo = (a, b) => { if (nT >= MAX_TRAMOS || b - a < 0.3) return; PT.set(x0 + ux * a, y, -(y0 + uy * a)); QT.setFromAxisAngle(YT, ry); ST.set(an, 1, b - a); MT.compose(PT, QT, ST); tramos.setMatrixAt(nT, MT); tramos.setColorAt(nT, CT); nT++; };
      if (punteada) { for (let a = 0; a < cuerpo; a += 5 * k) tramo(a, Math.min(cuerpo, a + 3 * k)); } else tramo(0, cuerpo);
      if (nP < MAX_PUNTAS) { PT.set(x0 + ux * cuerpo, y, -(y0 + uy * cuerpo)); QT.setFromAxisAngle(YT, ry); ST.set(an * 2.8, 1, hp); MT.compose(PT, QT, ST); puntas.setMatrixAt(nP, MT); puntas.setColorAt(nP, CT); nP++; }
      listaFl.push({ x0, y0, x1, y1, punteada, col: '#' + col.getHexString() });
    }
    function pintarFlechas(al) {
      if (!tramos) return; nT = nP = 0; listaFl.length = 0;
      for (const u of S.man) {
        if (u.lado !== 0 || !enCampoU(u)) continue;
        const elegido = sel.includes(u.id), pend = u.cola && u.cola.length;
        if (!elegido && u.mando !== 'jugador' && !u.rehacer) continue;
        const p0 = previo[u.id] || u; let x = p0.x + (u.x - p0.x) * al, y = p0.y + (u.y - p0.y) * al;
        if (u.rehacer) { unaFlecha(x, y, u.rehacer.x, u.rehacer.y, CF.rehacer, false, true); continue; }
        if (!vivo(u)) continue;
        if (u.orden === 'cargar' && S.man[u.obj] && enCampoU(S.man[u.obj])) { const v = S.man[u.obj]; unaFlecha(x, y, v.x, v.y, CF.cargar, false, elegido || !pend); x = v.x; y = v.y; }
        else if (u.dest && Math.hypot(u.dest.x - x, u.dest.y - y) > 4) { unaFlecha(x, y, u.dest.x, u.dest.y, u.orden === 'retirar' ? CF.retirar : CF.mover, false, elegido); x = u.dest.x; y = u.dest.y; }
        if (!pend) continue;
        for (const q of u.cola) {
          if (q.tipo === 'cargar') { const v = S.man[q.objetivo]; if (!v || !enCampoU(v)) continue; unaFlecha(x, y, v.x, v.y, CF.cargar, true, elegido); x = v.x; y = v.y; }
          else { unaFlecha(x, y, q.x, q.y, CF[q.cond] || CF.siempre, true, elegido); x = q.x; y = q.y; }
        }
      }
      tramos.count = nT; puntas.count = nP;
      for (const m of [tramos, puntas]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    }
    const enCampoU = u => u.estado !== 'fuera' && u.estado !== 'caida';

    /* ---------- barras sobre cada manípulo: hombres, moral, cansancio ---------- */
    let sepCam = '', sepT = -1e9;   /* BT1: la última separación de estandartes (cámara y hora) */
    function pintarBarras() {
      const al = Math.max(0, Math.min(1, acum / PASO)), y = altoN * TALLA * 1.9;
      for (const u of S.man) {
        const m = mans[u.id]; if (!m || !m.barra) continue; const b = m.barra;
        if (u.estado === 'fuera' || u.estado === 'caida' || (cine && cine.modo === 'apertura') || oculto.has(u.id)) { if (!b.hidden) b.hidden = true; continue; }
        rotular(u, b.lastChild);   /* BT1: con su estandarte oculto, su barra también */   /* CG8a: sin barras en el plano de apertura */
        const p0 = previo[u.id] || u, ye = estandartes && estandartes.alto(u.id) ? estandartes.alto(u.id) * 0.3 : y;   /* BT1: pegada al borde de abajo del paño (0,3 H; la caja cuelga de ahí, css/mando.css) */ V3.set(p0.x + (u.x - p0.x) * al, ye, -(p0.y + (u.y - p0.y) * al)).project(camara);   /* CG8a: bajo el paño del estandarte */
        if (V3.z > 1 || Math.abs(V3.x) > 1.05 || Math.abs(V3.y) > 1.05) { if (!b.hidden) b.hidden = true; continue; }
        b.hidden = false; b.style.transform = 'translate3d(' + Math.round((V3.x + 1) / 2 * ancho) + 'px,' + Math.round((1 - V3.y) / 2 * alto) + 'px,0)';
        const cl = 'mn-e' + (u.lado ? ' ene' : ' mio') + (sel.includes(u.id) ? ' sel' : '') + (!vivo(u) ? ' roto' : '');
        if (b.className !== cl) b.className = cl;
        const [h, mo, fa] = b.children, pon = (i, v) => { const w = Math.round(Math.max(0, Math.min(1, v)) * 100) + '%'; if (i.firstChild.style.width !== w) i.firstChild.style.width = w; };
        pon(h, u.n / u.n0); { const w = Math.round(Math.max(0, Math.min(1, (u.her || 0) / u.n0)) * 100) + '%', hb = h.lastChild; if (hb.style.width !== w) hb.style.width = w; }   /* sanos blanco, heridos ámbar, muertos el hueco */
        pon(mo, u.moral); pon(fa, 1 - u.fatiga);
      }
      /* BT1: las etiquetas no se pisan ni asoman encima de la ficha, la barra de órdenes, la de arriba o los avisos */
      const camK = Math.round(camara.position.x * 10) + ',' + Math.round(camara.position.y * 10) + ',' + Math.round(camara.position.z * 10) + ',' + ancho + 'x' + alto, ahoraE = performance.now();   /* BT1: cada ~100 ms o si la cámara cambia (no cada cuadro) */
      if (mods.RO && (camK !== sepCam || ahoraE - sepT > 100)) sepCam = camK, sepT = ahoraE;
      if (mods.RO && sepT === ahoraE) mods.RO.separaEstandartes($('capa'), { zonas: [$('abajo'), $('arriba'), $('formas'), $('mapa')], fijos: [$('aviso'), $('cinta')], pila: 2, peso: (e, r) => (e.classList.contains('sel') ? 100 : 0) + (e.classList.contains('ene') ? 0 : 10) + r.bottom / alto });   /* como mucho dos en torre: sobran las del rival más lejanas */
    }

    /* UNA-3c: bajo el estandarte de cada manípulo tuyo, por qué flaquea («Moral 34 · le pillan el flanco») o que huye.
       Se escribe al bajar del 60 % (CA15); los rehechos lo llevan siempre, para ver cómo sube */
    function textoMoral(u) {
      if (u.lado !== 0) return ['', ''];
      if (u.estado === 'roto') return u.rehacer ? (Math.hypot(u.rehacer.x - u.x, u.rehacer.y - u.y) > 3 ? ['Huye · van a rehacerse', 'huye'] : ['Se rehacen allí', 'huye']) : ['Huye · tócalos', 'huye'];
      if (!vivo(u)) return ['', ''];
      const M = Math.round(u.moral * 100);
      if (u.rehecho) return ['Rehechos · moral ' + M, 'rehecho'];
      if (u.moral >= 0.6) return ['', ''];
      const mot = Sim.motivos ? Sim.motivos(u, sel.includes(u.id) ? 2 : 1).map(m => m.txt) : [];
      return [['Moral ' + M].concat(mot).join(' · '), u.moral < 0.4 ? 'mal' : ''];
    }
    function rotular(u, s) { if (!s || s.tagName !== 'S') return; const [t, c] = textoMoral(u), cl = 'mot' + (c ? ' ' + c : ''); if (s.textContent !== t) s.textContent = t; if (s.className !== cl) s.className = cl; }

    /* ---------- ficha y botones de la selección ----------
       BT1: la barra común de seis (js/mando-varios.js, la misma que a pie): Formar… · Avanzar · Cargar · Alto · Relevo · Retirada, siempre
       con el mismo nombre en el mismo sitio. Sin manípulo elegido, apagados (al tocarlos dicen qué hacer). «Formar…» abre las formas
       encima de la barra, sin cambiarla. «Al tribuno» y «Bajar a pie» no son órdenes: van en la ficha, como botones de texto. */
    const FORMAS = Sim.FORMAS, SABE = Sim.SABE, MV = mods.MV, RO = mods.RO;
    const SUB_FORMA = { linea: 'la de siempre', columna: 'para marchar', cuna: 'rompe líneas', abierto: 'menos bajas al tiro', testudo: 'bajo los proyectiles', muro: 'para la carga', falange: 'picas de frente' };
    const HUECO = MV.HUECOS.grande, AVANCE = 40;   /* «Avanzar»: 40 m de frente, como la falange a pie (licencia de juego) */
    let verFormas = false, hudClave = '';
    $('ordenes').innerHTML = MV.BARRA.map((h, i) => { const k = h === 'propia' ? HUECO.propia : h; return '<button type="button" class="orden mn-o' + (h === 'propia' ? ' propia' : '') + '" data-h="' + h + '" aria-label="' + MV.ROTULO[k] + '" title="' + MV.ROTULO[k] + ' · tecla ' + (i + 1) + '"><span class="aro"><svg viewBox="0 0 32 32">' + MV.ICONO[k] + '</svg><kbd>' + (i + 1) + '</kbd></span><b>' + MV.ROTULO[k] + '</b></button>'; }).join('');   /* BT4: las órdenes como habilidades, con su tecla (1 a 6) */
    function puedeYa(o) { return Sim.puede(S, Object.assign({ lado: 0, ids: sel, x: 0, y: 0 }, o)); }
    /* la orden del simulador de cada hueco, para lo elegido ahora */
    function ordenDe(h) {
      const t = HUECO[h]; if (t === 'formar') return null;
      if (t === 'mover') { const us = sel.map(i => S.man[i]); if (!us.length) return null; let cx = 0, cy = 0; for (const u of us) { cx += u.x / us.length; cy += u.y / us.length; } const a = us[0].a; return { tipo: 'mover', x: cx + Math.cos(a) * AVANCE, y: cy + Math.sin(a) * AVANCE, a }; }
      return { tipo: t };
    }
    /* BT4: retratos (js/gfx/retratos-mando.js): RETRATO[tropa] y RETRATO.general, imágenes hechas una vez al cargar */
    const RETRATO = {};
    const CONSEJOS = ['Arrastra con el botón izquierdo para elegir a varios. Dos clics en uno eligen a todos los de su clase.', 'Clic derecho en el suelo: marchan. Dos clics: a la carrera. En un enemigo: cargan.', 'Arrastra con el botón derecho para dibujar el frente donde quieres que formen.', 'Las órdenes van en las teclas 1 a 6. Espacio pausa; H esconde los mandos.', 'Mueve la vista con W A S D, las flechas o el botón central. La rueda acerca.', 'Dos clics en una tarjeta te llevan a ese manípulo.'];
    /* BT6 · con plan de la pizarra (S.pizarra, js/pizarra.js): al empezar el general lo dice, y si cae un ala recuerda lo que mandaste. Solo lo dice: en vivo mandas tú */
    let planDicho = 0;
    function dichoPlan() {
      const P = S.pizarra, Pz = root.Pizarra; if (!P || !Pz || S.fase === 'fin') return '';
      const c = Pz.alaCaida(S);
      if (c >= 0) { if (!planDicho) planDicho = S.t; if (S.t - planDicho < 25) { const o = Pz.SI_CAE.find(x => x.k === P.siCae); return 'Ha caído ' + ['el ala izquierda', 'el centro', 'el ala derecha'][c] + '. Tu plan decía: «' + (o ? o.n : P.siCae) + '».'; } return ''; }
      return S.t < 8 ? 'Hemos formado como mandaste en la pizarra.' : '';
    }
    function dichoGeneral() {
      const dp = dichoPlan(); if (dp) return dp;
      if (desp) return 'Coloca a los tuyos dentro de la zona roja y, cuando estés listo, «Al combate».';
      const ult = cinta.length ? cinta[cinta.length - 1] : null; if (ult && ult.t) return ult.t;
      const mios = S.man.filter(u => u.lado === 0), suyos = S.man.filter(u => u.lado === 1), baja = l => Math.round(l.reduce((s, u) => s + (u.muertos || 0), 0));
      const k = Math.floor(S.t / 9) % (CONSEJOS.length + 1);
      if (k === CONSEJOS.length && S.t > 5) { const a = baja(mios), b = baja(suyos); return !a && !b ? 'Aún no ha caído nadie. Que no se rompa la línea.' : b > a * 1.3 ? 'Vamos ganando: ellos llevan ' + b + ' caídos y nosotros ' + a + '.' : a > b * 1.3 ? 'Nos están sangrando: ' + a + ' caídos nuestros por ' + b + ' suyos.' : 'Está igualado: ' + a + ' caídos nuestros, ' + b + ' suyos.'; }
      return CONSEJOS[k % CONSEJOS.length];
    }
    function parteVisible(si) {
      $('sectores').hidden=!si;
      $('fuerzas').setAttribute('aria-expanded',String(si));
    }
    function pintarParte(){
      $('frente').hidden=desp||oficial!=null||S.fase==='fin'||!lista;
      $('choque').hidden=$('frente').hidden||S.escenario!=='heraclea';
      if($('frente').hidden){parteVisible(false);return;}
      const {filas,sectores,riesgo}=mods.leerFrente(S);
      const b=$('fuerzas'),t=b.querySelectorAll('b'),m=b.querySelector('small');
      t[0].textContent=filas[0];t[1].textContent=filas[1];
      b.setAttribute('aria-label','Parte del frente. Tus tropas en pie '+filas[0]+'. Rivales en pie '+filas[1]+(riesgo?'. '+riesgo.nombre+' en peligro':''));
      b.querySelector('u').style.width=100*filas[0]/Math.max(1,filas[0]+filas[1])+'%';
      m.textContent=riesgo?'⚠ '+riesgo.nombre:'Frente';
      b.classList.toggle('alerta-ala',!!riesgo);
      if($('sectores').hidden)return;
      for(const fila of $('sectores').querySelectorAll('[data-sector]')){
        const f=sectores[Number(fila.dataset.sector)];
        fila.hidden=!f;if(!f)continue;
        fila.disabled=!f.ids.length;
        fila.classList.toggle('alerta-ala',f.peligro>=2);
        const texto='<b>'+f.nombre+'</b><span>'+f.hombres+' · '+f.moral+' %</span><small>'+f.estado+'</small>';
        if(fila.innerHTML!==texto)fila.innerHTML=texto;
      }
      $('auxilio').hidden=!riesgo;
      $('avanzada').disabled=!filas[0];
      if(riesgo)$('auxilio').textContent='Acudir · '+S.man[riesgo.prioridad].nom;
    }
    function enfocar(ids){
      if(!ids.length||oficial!=null||desp||S.fase==='fin')return;
      const unidades=ids.map(id=>S.man[id]).filter(vivo);
      if(!unidades.length)return;
      sel=unidades.map(u=>u.id);modoDespues=null;verFormas=false;cierraDespues();
      const xs=unidades.map(u=>u.x),ys=unidades.map(u=>u.y);
      if(cine)cine.libre();
      cam.x=(Math.min(...xs)+Math.max(...xs))/2;
      cam.z=-(Math.min(...ys)+Math.max(...ys))/2;
      cam.d=Math.max(92,(Math.max(...xs)-Math.min(...xs)+55)/camara.aspect*1.35,(Math.max(...ys)-Math.min(...ys)+35)*2.1);
      parteVisible(false);ponCamara();pintarHud(true);
    }
    $('fuerzas').addEventListener('click',()=>{parteVisible($('sectores').hidden);pintarParte();});
    $('sectores').addEventListener('click',ev=>{
      const b=ev.target.closest('button');
      if(!b||b.disabled)return;
      const p=mods.leerFrente(S);
      if(b.dataset.sector!=null)enfocar(p.sectores[+b.dataset.sector].ids);
      else if(b===$('auxilio')&&p.riesgo)enfocar([p.riesgo.prioridad]);
      else if(b===$('avanzada'))primeraFila();
      else if(b===$('panorama')){parteVisible(false);if(cine)cine.libre();camaraInicial();}
      else if(b===$('ocultar')){parteVisible(false);el.classList.add('limpio');}
    });
    $('mostrar').addEventListener('click',()=>el.classList.remove('limpio'));
    lienzo.addEventListener('pointerdown',()=>parteVisible(false));
    const cercanos=mods.cercano;
    function pintarHabilidad(){
      const boton=$('tecnica'),unidades=sel.map(i=>S.man[i]).filter(u=>u&&!u.lado&&vivo(u)&&cercanos.perfil(u));
      boton.hidden=desp||!unidades.length||!$('sectores').hidden;
      if(boton.hidden)return;
      const listos=unidades.filter(u=>!cercanos.recarga(S,u));
      const activos=unidades.filter(u=>cercanos.activa(S,u));
      const nombres=[...new Set(unidades.map(u=>cercanos.perfil(u).habilidad.nombre))];
      const titulo=nombres.length===1?nombres[0]:'Habilidades';
      const segundos=activos.length?Math.max(...activos.map(u=>(u.activaHasta-S.n)*Sim.PASO)):Math.min(...unidades.map(u=>cercanos.recarga(S,u)));
      boton.textContent=listos.length?títuloDeOrden(titulo,listos.length):(activos.length?titulo:'Recarga')+' · '+Math.ceil(segundos)+' s';
      boton.title='F · '+[...new Set(unidades.map(u=>cercanos.perfil(u).habilidad.texto))].join(' ');
      boton.classList.toggle('activa',!!activos.length);boton.disabled=!listos.length;
    }
    function títuloDeOrden(n,k){return n+(k>1?' ×'+k:'')+'  ·  F';}
    $('tecnica').addEventListener('click',()=>{
      if(desp||!lista||oficial!=null)return;
      const n=cercanos.habilidad(S,sel);
      if(n){aviso(n===1?'Habilidad activada':n+' manípulos activan su habilidad');pintarHabilidad();guarda();}
    });
    function pintarHud(fuerza) {
      pintarParte();
      pintarHabilidad();
      pintaDecisiones();
      sel = sel.filter(i => S.man[i] && (vivo(S.man[i]) || huyeMio(S.man[i])));
      if (sel.some(i => !vivo(S.man[i]))) sel = sel.filter(i => !vivo(S.man[i])).slice(0, 1);   /* a un roto se le manda solo */
      const t = Math.floor(S.t), reloj = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); if ($('reloj').textContent !== reloj) $('reloj').textContent = reloj;
      const ft = $('ficha-t');
      let html = '', fb = '', formas = '';
      if (!sel.length) { html = '<span class="mn-gen">' + (RETRATO.general ? '<img src="' + RETRATO.general + '" alt="">' : '') + '</span><span class="mn-dice"><b>Tu general</b><q>' + esc(dichoGeneral()) + '</q></span>'; verFormas = false; }   /* BT4: la cara del general y lo que dice (lo pidió el jugador: menos texto, como Total War) */
      else if (!vivo(S.man[sel[0]])) { const u = S.man[sel[0]]; html = '<span class="mn-escu">' + esc(letra(u)) + '</span><span class="mn-fi"><b>' + esc(u.nom) + '</b><span class="mn-sel"><em class="mal">huyen</em></span><span class="mn-cif">' + (u.rehacer ? 'Van a rehacerse donde marcaste.' : 'Toca un sitio detrás de los tuyos: se rehacen allí.') + '</span></span>'; verFormas = false; }
      else {
        const us = sel.map(i => S.man[i]);
        if (us.length === 1) {
          const u = us[0], p = Sim.palabras(u, S), tono = { firme: 'bien', duda: 'medio', rompe: 'mal' }[p.animo] || '', tc = { fresca: 'bien', cansada: 'medio', agotada: 'mal' }[p.cansancio] || '', tb = { ganando: 'bien', igualado: 'medio', perdiendo: 'mal' }[p.combate] || '';
          /* BT2: la ficha como una tarjeta: escudo con la letra, nombre, quién lo lleva, la barra de hombres (sanos, heridos, caídos) y tres sellos */
          const pS = Math.round(Math.max(0, u.n - (u.her || 0)) / u.n0 * 100), pH = Math.round(Math.min(u.n, u.her || 0) / u.n0 * 100);
          html = (RETRATO[u.tropa] ? '<span class="mn-escu img"><img src="' + RETRATO[u.tropa] + '" alt=""></span>' : '<span class="mn-escu">' + esc(letra(u)) + '</span>') + '<span class="mn-fi"><b>' + esc(u.nom) + '</b><small>' + esc(FORMAS[u.forma].n) + (u.cambio > 0 ? ' (formando)' : '') + ' · ' + (u.mando === 'jugador' ? 'lo llevas tú' : 'lo lleva el tribuno') + '</small>' +
            '<i class="mn-hom" title="Sanos, heridos y caídos"><b style="width:' + pS + '%"></b><u style="width:' + pH + '%"></u></i>' +
            '<span class="mn-cif">' + Math.round(u.n) + ' en pie' + (u.her ? ' · ' + Math.round(u.her) + ' heridos' : '') + ' · ' + Math.round(u.muertos || 0) + ' caídos de ' + u.n0 + '</span>' +
            '<span class="mn-sel"><em class="' + tono + '">' + esc(p.animo) + '</em><em class="' + tc + '">' + esc(p.cansancio) + '</em>' + (p.combate ? '<em class="' + tb + '">' + esc(p.combate) + '</em>' : '') + '</span></span>';
        } else html = '<span class="mn-escu">' + us.length + '</span><span class="mn-fi"><b>' + us.length + ' manípulos</b><small>' + Math.round(us.reduce((s, u) => s + u.n, 0)) + ' hombres en pie</small><span class="mn-sel">' + us.map(u => '<em>' + esc(letra(u)) + '</em>').join('') + '</span></span>';
        if (us.some(u => u.mando === 'jugador')) { const no = puedeYa({ tipo: 'devolver' }); fb += '<button type="button" class="mn-t' + (no ? ' no' : '') + '" data-devolver="1" data-no="' + esc(no) + '">Al tribuno</button>'; }
        { const no = us.some(u => (u.cola || []).length < Sim.COLA_MAX) ? '' : 'Ya tienen tres órdenes pendientes'; fb += '<button type="button" class="mn-t' + (no ? ' no' : '') + (modoDespues ? ' on' : '') + '" data-despues="1" data-no="' + esc(no) + '">Después…</button>'; }   /* UNA-3b */
        if (us.length === 1 && us[0].lado === 0 && oficial !== us[0].id) fb += '<button type="button" class="mn-t" data-oficial="1">Ojos del oficial</button>';   /* BT2: «Subir a la colina» solo arriba, no repetido aquí */
        /* UNA-4: en la misma batalla (antes «Bajar a pie» abría otra escena) */
        if (!$('desp').hidden) fb += '<button type="button" class="mn-t" data-gira="1" aria-label="Girar a la izquierda">⟲ Girar</button><button type="button" class="mn-t" data-gira="-1" aria-label="Girar a la derecha">Girar ⟳</button>';   /* CG5a: girar al desplegar */
        if (verFormas) {
          const fs = []; for (const u of us) for (const f of (SABE[u.tropa] || ['linea', 'columna'])) if (!fs.includes(f)) fs.push(f);
          formas = fs.map(f => { const o = { tipo: 'formar', forma: f }, no = puedeYa(o); return '<button type="button" class="mn-f' + (no ? ' no' : '') + (us.every(u => u.forma === f) ? ' on' : '') + '" data-o="' + esc(JSON.stringify(o)) + '" data-no="' + esc(no) + '"><span>' + esc(FORMAS[f].n) + '</span><small>' + esc(SUB_FORMA[f] || '') + '</small></button>'; }).join('') +
            '<button type="button" class="mn-f b" data-volver="1"><span>Cerrar</span><small>sin cambiar</small></button>';
        }
      }
      /* los seis: siempre los mismos; apagado el que ahora no vale (data-no dice por qué) */
      let est = '';
      for (const b of $('ordenes').children) {
        const h = b.dataset.h, o = ordenDe(h), no = !sel.length ? 'Toca antes un manípulo tuyo' : o ? puedeYa(o) : '';
        const vig = sel.length && (h === 'propia' ? verFormas : h === 'alto' ? sel.every(i => S.man[i].orden === 'aguantar') : h === 'retirada' ? sel.every(i => S.man[i].orden === 'retirar') : h === 'cargar' ? sel.every(i => S.man[i].orden === 'cargar') : h === 'avanzar' ? sel.every(i => S.man[i].orden === 'mover') : h === 'relevo' ? sel.every(i => S.man[i].relevo > 0) : false);
        b.dataset.no = no; est += h + (no ? 0 : 1) + (vig ? 1 : 0);
        b.classList.toggle('apagada', !!no); b.classList.toggle('no', !!no); b.classList.toggle('vigente', !!vig);
      }
      const clave = html + '|' + fb + '|' + formas + '|' + varios;
      if (clave !== hudClave || fuerza) {
        hudClave = clave; ft.innerHTML = html; $('formas').innerHTML = formas; $('formas').hidden = !formas;
        for (const q of [...$('ficha-b').children]) if (q !== $('varios')) q.remove();
        $('varios').insertAdjacentHTML('beforebegin', fb);
        $('varios').setAttribute('aria-pressed', varios ? 'true' : 'false'); $('varios').classList.toggle('on', varios);
      }
      el.classList.toggle('formas', !!formas);   /* BT2: con las formas abiertas, el duelo se aparta (no se pisan) */
      el.classList.toggle('sin-eleccion',!sel.length);
      pintarTropas(); pintarMapa();
      if (oficial != null && DUELO_BOTONES) {   /* BT2: el rótulo del golpe dice qué pasa ahora, para que se entienda solo */
        const d = ofFig && ofFig.est === 0 && ofFig.lucha && ofFig.du && ofFig.du.rival ? ofFig.du : null;
        const tx = !ofFig || ofFig.est !== 0 ? 'Tu soldado ha caído: el siguiente toma su sitio' : !d ? 'Eres el del centro de la primera fila · nadie delante aún' : d.st === 'guardia' || d.st === 'rehace' ? 'Tienes uno delante: ¡golpea!' : 'Espera a recuperarte…';
        const pt = $('duelo-t'); if (pt.textContent !== tx) pt.textContent = tx;
        $('duelo').classList.toggle('listo', !!d && (d.st === 'guardia' || d.st === 'rehace'));
        $('duelo').classList.toggle('nadie', !d);
      }
      void est;
    }
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const letra = u => String(nombreTropa(u.tropa)).trim().charAt(0).toUpperCase();   /* la misma inicial que su estandarte */
    /* BT2: la fila de tus manípulos (como las tarjetas de unidad de Total War): tocar una elige ese manípulo (con «Varios», suma o
       quita); tocarla dos veces lleva la cámara a él. Cada tarjeta: la inicial, el número romano y dos rayas (hombres y moral) */
    let tropasHechas = '';
    function pintarTropas() {
      const box = $('tropas'), mios = S.man.filter(u => u.lado === 0), ids = mios.map(u => u.id).join(',') + '|' + Object.keys(RETRATO).length;
      if (ids !== tropasHechas) {
        tropasHechas = ids;
        box.innerHTML = mios.map(u => { const num = (String(u.nom).match(/\b([IVXL]+)$/) || [, ''])[1]; const im = RETRATO[u.tropa]; return '<button type="button" class="mn-tr' + (im ? ' img' : '') + '" data-id="' + u.id + '" title="' + esc(u.nom) + '">' + (im ? '<img src="' + im + '" alt="">' : '') + '<span>' + esc(im ? '' : letra(u)) + '<sub>' + esc(num) + '</sub></span><i><b></b></i><i class="m"><b></b></i></button>'; }).join('');
      }
      for (const b of box.children) {
        const u = S.man[+b.dataset.id]; if (!u) continue;
        const fuera = u.estado === 'fuera' || u.estado === 'caida', cl = 'mn-tr' + (RETRATO[u.tropa] ? ' img' : '') + (sel.includes(u.id) ? ' sel' : '') + (fuera ? ' fuera' : !vivo(u) ? ' roto' : u.moral < 0.4 ? ' flojo' : '') + (oficial === u.id ? ' ofi' : '');
        if (b.className !== cl) b.className = cl;
        const [h, m] = b.querySelectorAll('i b'), wh = Math.round(Math.max(0, u.n / u.n0) * 100) + '%', wm = Math.round(Math.max(0, Math.min(1, u.moral)) * 100) + '%';
        if (h.style.width !== wh) h.style.width = wh; if (m.style.width !== wm) m.style.width = wm;
      }
    }
    /* BT2 · minimapa arriba a la izquierda (lo pidió el jugador): el trozo del campo donde están los ejércitos, cada manípulo como su
       rectángulo (rojo los tuyos, el color del rival los suyos, oro el elegido, apagados los que huyen) y un triángulo con hacia dónde
       mira tu vista. Tocarlo lleva la vista allí (desde la colina; en «Ojos del oficial», primero sube) */
    const MAPA = { x0: -200, x1: 200, y0: -130, y1: 130, t: 0 };
    function pintarMapa(forzar) {
      const cv = $('mapa'); if (!cv || cv.offsetParent === null) return;
      const ahora = performance.now(); if (!forzar && ahora - MAPA.t < 150) return; MAPA.t = ahora;
      const W = cv.width, H = cv.height, g = cv.getContext('2d'), en = S.man.filter(u => u.estado !== 'fuera' && u.estado !== 'caida');
      if (en.length) {   /* el encuadre sigue a los ejércitos, suave, con 45 m de holgura y nunca menos de 260 m de ancho */
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const u of en) { x0 = Math.min(x0, u.x); x1 = Math.max(x1, u.x); y0 = Math.min(y0, u.y); y1 = Math.max(y1, u.y); }
        let cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = Math.max(260, x1 - x0 + 90), h = Math.max(w * H / W, y1 - y0 + 90); w = Math.max(w, h * W / H); h = w * H / W;
        const k = forzar ? 1 : 0.15; MAPA.x0 += (cx - w / 2 - MAPA.x0) * k; MAPA.x1 += (cx + w / 2 - MAPA.x1) * k; MAPA.y0 += (cy - h / 2 - MAPA.y0) * k; MAPA.y1 += (cy + h / 2 - MAPA.y1) * k;
      }
      const sx = W / (MAPA.x1 - MAPA.x0), aX = x => (x - MAPA.x0) * sx, aY = y => (MAPA.y1 - y) * sx;   /* arriba del mapa = hacia el rival, como en la pantalla */
      g.clearRect(0, 0, W, H);
      if (entorno && entorno.rio) { g.beginPath(); for (let k = 0; k <= 24; k++) { const y = MAPA.y0 + (MAPA.y1 - MAPA.y0) * k / 24, px = aX(entorno.rio.x(-y)); if (k) g.lineTo(px, aY(y)); else g.moveTo(px, aY(y)); } g.lineWidth = Math.max(3, entorno.rio.an * 2 * sx); g.strokeStyle = '#4f7f8c'; g.stroke(); }   /* BT6: el río */
      for (const u of en) {
        const F = Math.max(6, Sim.frente(u) * sx), D = Math.max(4, Sim.fondo(u) * sx), es = sel.includes(u.id), roto = !vivo(u);
        g.save(); g.translate(aX(u.x), aY(u.y)); g.rotate(-u.a + Math.PI / 2);
        g.globalAlpha = roto ? 0.45 : 1; g.fillStyle = es ? '#e9c063' : u.lado ? '#' + new THREE.Color(COLOR[1]).getHexString() : '#d2402f';
        g.fillRect(-F / 2, -D / 2, F, D); g.fillStyle = 'rgba(255,243,220,.9)'; g.fillRect(-F / 2, -D / 2, F, Math.max(1, D * 0.25));   /* el frente, claro */
        g.restore();
      }
      /* la vista: dónde mira la cámara y hacia dónde */
      const e = camara.matrixWorld.elements, dx = -e[8], dz = -e[10], cp = camara.position, t = cp.y > 1 && e[9] > 0.05 ? cp.y / e[9] : 40;
      const vx = cp.x + dx * t, vy = -(cp.z + dz * t), px = aX(vx), py = aY(vy), ang = Math.atan2(-dz, dx);
      g.save(); g.translate(Math.max(6, Math.min(W - 6, px)), Math.max(6, Math.min(H - 6, py))); g.rotate(-ang + Math.PI / 2);
      g.beginPath(); g.moveTo(0, -9); g.lineTo(6, 6); g.lineTo(-6, 6); g.closePath(); g.fillStyle = 'rgba(255,243,220,.85)'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#1f170b'; g.stroke(); g.restore();
    }
    $('mapa').addEventListener('pointerdown', e => {
      if (!lista) return; e.preventDefault(); e.stopPropagation();
      const cv = $('mapa'), r = cv.getBoundingClientRect(), sx = (MAPA.x1 - MAPA.x0) / r.width, x = MAPA.x0 + (e.clientX - r.left) * sx, y = MAPA.y1 - (e.clientY - r.top) * sx;
      if (oficial != null) subirColina();
      if (cine) cine.libre(); cam.x = x; cam.z = -y; ponCamara(); pintarMapa(true);
    });
    let tropaT = 0, tropaId = -1;
    function tocaTropa(id, mas) {   /* BT5: mas = con Mayús o Ctrl, suma o quita (en el PC no hace falta «Varios») */
      const u = S.man[id]; if (!u || !lista) return;
      if (u.estado === 'fuera' || u.estado === 'caida') { aviso(u.nom + ': ya no están en el campo'); return; }
      const ahora = performance.now(), doble = tropaId === id && ahora - tropaT < 450; tropaT = ahora; tropaId = id;
      if (doble) { if (cine) cine.libre(); cam.x = u.x; cam.z = -u.y; cam.d = Math.min(cam.d, 160); ponCamara(); return; }
      if (varios || mas) sel = sel.includes(id) ? sel.filter(i => i !== id) : sel.concat([id]);
      else sel = [id];
      modoDespues = null; verFormas = false; cierraDespues(); pintarHud(true);
    }
    let avisoHasta = 0;
    function aviso(txt) { const a = $('aviso'); a.textContent = txt; a.hidden = false; avisoHasta = performance.now() + 2600; }
    function ordenar(o) {
      const ord = Object.assign({ lado: 0, ids: sel.slice() }, o), no = Sim.ordenar(S, ord);
      if (no) aviso(no); else if (o.tipo === 'formar' || o.tipo === 'devolver') verFormas = false;
      if (!no) grita(o.tipo);
      pintarHud(true); return no;
    }
    /* UNA-5 · las voces del muro (assets/voces/viva-*.mp3, Piper): el oficial grita la orden que das. Una cada vez y no más de una cada 4 s */
    const GRITOS = { mover: 'viva-avanzad', cargar: 'viva-empujad', aguantar: 'viva-aguantad', alto: 'viva-aguantad' };
    let tGrito = -9, vocesPedidas = false;
    function grita(tipo) {
      const So = root.Sonido, id = GRITOS[tipo]; if (!So || !So.voz || !id) return;
      if (!vocesPedidas && So.cargaVoces) { vocesPedidas = true; try { So.cargaVoces(Object.values(GRITOS).concat('viva-arenga')); } catch (e) { /* sin voz */ } }
      const ahora = performance.now() / 1000; if (ahora - tGrito < 4) return;
      if (So.voz(id, { v: 0.85, espera: 0.6 }) === true) tGrito = ahora;
    }
    $('ordenes').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !lista) return;
      if (b.dataset.no) { aviso(b.dataset.no); return; }
      if (b.dataset.h === 'propia') { verFormas = !verFormas; pintarHud(true); return; }
      if (desp) { aviso('En el despliegue solo se coloca y se forma. Las órdenes, tras «Al combate»'); return; }   /* CG5a */
      const o = ordenDe(b.dataset.h); if (o) ordenar(o);
    });
    $('formas').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !lista) return;
      if (b.dataset.volver) { verFormas = false; pintarHud(true); return; }
      if (b.dataset.no) { aviso(b.dataset.no); return; }
      if (desp) {   /* CG5a: en el despliegue la forma cambia al momento y sigue llevándolo su tribuno */
        const o = JSON.parse(b.dataset.o); for (const i of sel) { const u = S.man[i]; if (u && (SABE[u.tropa] || ['linea', 'columna']).includes(o.forma)) { u.forma = o.forma; u.luego = null; u.cambio = 0; } }
        verFormas = false; refresca(); pintarHud(true); return;
      }
      ordenar(JSON.parse(b.dataset.o));
    });
    $('ficha-b').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !lista || b === $('varios')) return;
      if (b.dataset.no) { aviso(b.dataset.no); return; }
      if (b.dataset.gira) { giraDesp(fotoSel(), +b.dataset.gira * Math.PI / 12); return; }   /* CG5a: 15° por toque */
      if (b.dataset.bajar) { bajar(sel[0]); return; }
      if (b.dataset.oficial) { if (oficial === sel[0]) subirColina(); else { const no = verOficial(sel[0]); if (no) aviso(no); } return; }
      if (b.dataset.despues) { const r = b.getBoundingClientRect(); abreDespues(r.right, r.top); return; }
      if (b.dataset.devolver) ordenar({ tipo: 'devolver' });
    });
    $('varios').addEventListener('click', () => { varios = !varios; pintarHud(true); });
    $('tropas').addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) tocaTropa(+b.dataset.id, e.shiftKey || e.ctrlKey); });
    /* ---------- LP7: «Bajar a pie» con el control del bloque (LP0, «Sí, aprobado»). Mandas tu manípulo, no a un hombre: la escena
       de «Manípulo a pie» (gobierno/maquetas/bloque/, LP3–LP5a: dibujar el frente con el dedo, cuatro órdenes que se iluminan,
       pellizco a la vista del oficial, «Datos ▾», física) se abre en una capa encima, con las fuerzas de aquí: tu manípulo, el
       enemigo de enfrente y, si los hay cerca, un vecino a cada lado, su reserva y sus tiradores. Se lucha hasta que a uno le
       queda el 15 % (FIN_LUCHA). Mientras, la batalla grande espera en pausa. Al volver, Sim.vuelveDePie pone bajas, roturas y
       dónde acabó tu manípulo: la batalla solo recibe hombres. Nada se copia de la maqueta: es la misma página. ---------- */
    const LIGERA = new Set(['velites', 'milicia', 'honderos', 'peltastas']);   /* tiradores: hacen de «tiradores» del rival */
    const PICAS = new Set(['falange', 'hoplitas', 'sagrada']);                  /* LP7b: la falange baja a la maqueta de LP6; los hoplitas, aún no */
    const TOPE_AP = { tuyo: 120, centro: 120, lado: 70, reserva: 50, tiradores: 30 };   /* hombres por bloque a pie: con todos, 600 (el motor de física, cerca de 1 ms por paso) */
    const RUTA_AP = 'gobierno/maquetas/bloque/index.html';
    /* LP7b: la falange de picas baja a «Falange a pie» (gobierno/maquetas/falange/, LP6: el mismo control, con sarisas), con el mismo
       contrato de capa (?lp7=, window.__bloque, postMessage). Allí se lucha con 96 contra 96 (su maqueta); las bajas vuelven a escala */
    const RUTA_FAL = 'gobierno/maquetas/bloque/index.html?formacion=falange', N_FAL = 96;   /* FU3: la escena del bloque con la formación falange */
    function puedeBajar(id) {
      const u = S.man[id];
      if (!lista) return 'Aún se están formando'; if (S.fase === 'fin') return 'La batalla ha terminado';
      if (!u || u.lado !== 0) return 'Solo puedes bajar con los tuyos';
      if (!vivo(u)) return 'Están rotos: no te seguirían';
      if (!NUEVO[u.tropa] || LIGERA.has(u.tropa)) return 'A pie, de momento, solo con la infantería de línea';
      if (PICAS.has(u.tropa) && u.tropa !== 'falange') return 'Los hoplitas a pie aún no: su lanza no es la sarisa';
      if (!delanteDe(u)) return 'No hay enemigo delante';
      return '';
    }
    const linea = v => vivo(v) && NUEVO[v.tropa] && !LIGERA.has(v.tropa);
    /* en el marco de u: lado (+ a su derecha) y del (+ hacia delante), en metros */
    function enMarco(u, v) { const c = Math.cos(u.a), s = Math.sin(u.a), dx = v.x - u.x, dy = v.y - u.y; return { lado: dx * s - dy * c, del: dx * c + dy * s }; }
    /* el enemigo con el que pelearás: el que te toca de frente o, si no, el de línea más cerca por delante */
    function delanteDe(u) {
      const c = (S.cont[u.id] || []).map(k => S.man[k.id]).filter(v => v && v.lado === 1 && linea(v));
      if (c.length) return c[0];
      let mejor = null, md = 1e9;
      for (const v of S.man) { if (v.lado !== 1 || !linea(v)) continue; const p = enMarco(u, v); if (p.del < -5) continue; const d = Math.hypot(p.lado * 1.6, p.del); if (d < md) { md = d; mejor = v; } }
      return mejor;
    }
    function planApie(id) {
      const u = S.man[id], ce = delanteDe(u), pc = enMarco(u, ce), usados = new Set([u.id, ce.id]), mapa = {}, fuerzas = {};
      const pon = (k, v, tope) => { if (!v) return 0; usados.add(v.id); const h = Math.max(10, Math.min(TOPE_AP[tope], Math.round(v.n))); mapa[k] = { id: v.id, esc: v.n / h }; return h; };
      /* el más cerca de un sitio (lado, del) de mi marco, a menos de r metros, que cumpla ok */
      const cerca = (ok, lado, del, r) => { let m = null, md = r; for (const v of S.man) { if (usados.has(v.id) || !ok(v)) continue; const p = enMarco(u, v), d = Math.hypot(p.lado - lado, p.del - del); if (d < md) { md = d; m = v; } } return m; };
      fuerzas.tuyo = pon('tuyo', u, 'tuyo'); fuerzas.centro = pon('centro', ce, 'centro');
      const mio = v => v.lado === 0 && linea(v), suyo = v => v.lado === 1 && linea(v);
      fuerzas.amigas = [pon('amigas0', cerca(mio, -36, 0, 30), 'lado'), pon('amigas1', cerca(mio, 36, 0, 30), 'lado')];
      fuerzas.alas = [pon('alas0', cerca(suyo, pc.lado - 36, pc.del, 30), 'lado'), pon('alas1', cerca(suyo, pc.lado + 36, pc.del, 30), 'lado')];
      fuerzas.reserva = pon('reserva', cerca(suyo, pc.lado, pc.del + 22, 60), 'reserva');
      fuerzas.tiradores = pon('tiradores', cerca(v => v.lado === 1 && vivo(v) && LIGERA.has(v.tropa), pc.lado, pc.del - 12, 60), 'tiradores');
      const lejos = Math.max(12, Math.min(70, Math.round(pc.del - Sim.fondo(u) / 2 - Sim.fondo(ce) / 2)));
      /* el soldado de cada bando: el de su tropa (NUEVO); el romano de línea y el galo, los de la maqueta (Meshy) */
      const sold = (t, lado) => { if (lado === 0 ? ['hastati', 'principes'].includes(t) : t === 'galos') return null; const [nom, pueblo = nom] = NUEVO[t].split(':'), M = SOLD || {}, pal = M.PUEBLOS && M.PUEBLOS[pueblo], propio = M.ROMANOS && M.ROMANOS.has(pueblo) === (lado === 0);
        return { modelo: nom, paleta: propio ? pal || null : M.gama ? M.gama(COLOR[lado], pal) : null }; };
      const n = nombreTropa(ce.tropa), Los = n.charAt(0).toUpperCase() + n.slice(1);
      const plan = { semilla: (id * 131 + Math.round(S.t * 10)) % 9973 + 1, nivel: 'normal', fuerzas, lejos, r: sold(u.tropa, 0), g: sold(ce.tropa, 1),
        rival: { los: ce.tropa === 'galos' ? 'los galos' : 'los suyos', Los }, objetivo: 'Rompe su centro: se lucha hasta el 15 %' };
      return { plan, mapa };
    }
    /* LP7b: la falange contra el que tiene delante (las reglas del rival son las de los manípulos; su soldado y su color, los suyos) */
    function planFalange(id) {
      const u = S.man[id], ce = delanteDe(u), pc = enMarco(u, ce), n = nombreTropa(ce.tropa), Los = n.charAt(0).toUpperCase() + n.slice(1);
      const lejos = Math.max(22, Math.min(52, Math.round(pc.del - Sim.fondo(u) / 2 - Sim.fondo(ce) / 2)));
      const plan = { semilla: (id * 131 + Math.round(S.t * 10)) % 9973 + 1, lejos, unidad: ce.tropa, color: COLOR[1], rival: { Los }, objetivo: 'Rompe su línea: se lucha hasta el 15 %' };
      return { plan, mapa: { tuyo: { id: u.id, esc: u.n / N_FAL }, centro: { id: ce.id, esc: ce.n / N_FAL } }, falange: true };
    }
    function bajar(id) {
      const no = puedeBajar(id); if (no) { aviso(no); return no; }
      const fal = S.man[id].tropa === 'falange', P = fal ? planFalange(id) : planApie(id), f = document.createElement('iframe');
      apie = { id, P, frame: f, pausaAntes: S.pausa, t0: performance.now() };
      pausa(true); arrastre = null; gesto = null; dedos.clear(); verFormas = false; sel = [id];
      f.id = 'mn-apie'; f.title = fal ? 'A pie, con tu falange' : 'A pie, con tu manípulo'; f.setAttribute('allow', 'autoplay');
      f.src = (fal ? RUTA_FAL + '&' : RUTA_AP + '?') + 'lp7=' + encodeURIComponent(JSON.stringify(P.plan));
      el.appendChild(f); el.classList.add('apie'); pintarHud(true);
      return '';
    }
    /* vuelve de la capa: r (de la página, al salir) o lo que haya ahora si sales tú desde aquí */
    function subir(r) {
      if (!apie) return; const a = apie; apie = null;
      if (r === undefined) { try { r = a.frame.contentWindow.__bloque.lp7(); } catch (e) { r = null; } }
      let txt = 'Vuelves al mando';
      if (r) { const o = Sim.vuelveDePie(S, { tuyo: a.id, mapa: a.P.mapa, r }); txt = (r.ganador === 'tuyo' ? 'Victoria a pie' : r.ganador === 'enemigo' ? (a.P.falange ? 'Tu falange rompió' : 'Tu manípulo rompió') : 'Vuelves al mando') + ' · bajas: ' + o.bajas[0] + ' tuyas, ' + o.bajas[1] + ' suyas'; }
      try { a.frame.src = 'about:blank'; } catch (e) { /* nada */ } a.frame.remove();
      el.classList.remove('apie'); medir(); previo = S.man.map(u => ({ x: u.x, y: u.y, a: u.a })); colocar(0, true); avisos();
      const u = S.man[a.id]; if (cine) cine.libre(); cam.x = u.x; cam.z = -u.y; ponCamara();
      sel = vivo(u) ? [a.id] : []; pausa(a.pausaAntes); pintarHud(true); aviso(txt);
      if (S.fase === 'fin') finYa();
    }
    function alMensaje(e) { if (!apie || e.source !== apie.frame.contentWindow || !e.data || e.data.aqvila !== 'lp7') return; subir(e.data.r || null); }
    window.addEventListener('message', alMensaje); salidas.push(() => window.removeEventListener('message', alMensaje));
    /* para las pruebas: la escena de dentro (window.__bloque de la maqueta) */
    const dentro = () => { try { return apie && apie.frame.contentWindow.__bloque; } catch (e) { return null; } };

    /* ---------- avisos en palabras, del registro S.reg ---------- */
    let nReg = 0, chocaron = false, nCuadros = 0; const cinta = [];
    /* CG8a: una nube de polvo donde chocan o cargan */
    function polvoDe(e) {
      if (!entorno || !entorno.golpe || !/^(choque|carga|carga-frenada|ruptura|desboque|picas-rotas)$/.test(e.tipo)) return;
      const u = e.id !== undefined ? S.man[e.id] : null, v = e.con !== undefined ? S.man[e.con] : null; if (!u) return;
      const x = v ? (u.x + v.x) / 2 : u.x, y = v ? (u.y + v.y) / 2 : u.y, a = v ? Math.atan2(v.y - u.y, v.x - u.x) + Math.PI / 2 : u.a + Math.PI / 2;
      entorno.golpe(x, -y, Math.min(Sim.frente(u), v ? Sim.frente(v) : 99), a, e.tipo === 'choque' ? 1 : 0.8);
    }
    function avisos() {
      const nuevos = [];
      for (; nReg < S.reg.length; nReg++) {
        const e = S.reg[nReg]; suena(e); if (cine) cine.evento(e); polvoDe(e); if (banda && root.Voces) { if (e.tipo === 'fin') banda.fin(e.como); else { const sit = root.Voces.deSim(e); if (sit) banda.dice(sit); } }
        const u = e.id !== undefined ? S.man[e.id] : null, nom = u ? u.nom : '', mio = e.lado === 0;
        let t = '', tono = '';
        if (e.tipo === 'flanqueo') { t = mio ? '¡Flanco al aire! Os flanquean a ' + nom : 'Flanqueáis a ' + nom; tono = mio ? 'mal' : 'bien'; }
        else if (e.tipo === 'retaguardia') { t = mio ? '¡Os atacan por la espalda! ' + nom : 'Atacáis por la espalda a ' + nom; tono = mio ? 'mal' : 'bien'; }
        else if (e.tipo === 'duda') { t = mio ? nom + ': a punto de romper' : nom + ' (enemigos) dudan'; tono = mio ? 'mal' : 'bien'; }
        else if (e.tipo === 'ruptura') { t = mio ? '¡Huyen los ' + nom + '!' : 'Huyen los ' + nom; tono = mio ? 'mal' : 'bien'; }
        else if (e.tipo === 'testudo-roto') { t = e.texto; tono = mio ? 'mal' : 'bien'; }
        else if (e.tipo === 'carga' || e.tipo === 'carga-frenada') { t = e.texto; tono = (e.tipo === 'carga') === mio ? 'bien' : 'mal'; } else if (e.tipo === 'picas-rotas') { t = e.texto; tono = mio ? 'bien' : 'mal'; } else if (e.tipo === 'decision' && e.lado === 0) { t = e.texto; tono = 'bien'; }
        else if (e.tipo === 'relevo' && mio) t = e.texto;
        else if (e.tipo === 'caida') { t = e.texto; tono = mio ? 'mal' : 'bien'; }
        else if (e.tipo === 'tactica') { t = e.texto; tono = (e.tac === 'galos-fin' || e.tac === 'falange' || e.tac === 'envuelto' || e.tac === 'copados') === mio ? 'mal' : 'bien'; }   /* TH1 */
        else if(e.tipo==='elefantes-siris'){t=e.texto;tono=mio?'bien':'mal';}
        else if (e.tipo === 'choque' && !chocaron) { chocaron = true; t = '¡Chocan las líneas!'; }
        else if (mio && (e.tipo === 'encadena' || e.tipo === 'rehecho' || e.tipo === 'vuelven')) { t = e.texto; tono = 'bien'; }   /* UNA-3 */
        else if (mio && e.tipo === 'cola-no') { t = e.texto; tono = 'mal'; }
        if (t) nuevos.push({ t, tono });
      }
      const ahora = performance.now();
      for (const n of nuevos.slice(-3)) { if (cinta.some(c => c.t === n.t)) continue; cinta.push(Object.assign(n, { hasta: ahora + 5000, c0: nCuadros })); }
      while (cinta.length > 3) cinta.shift();
      for (let i = cinta.length - 1; i >= 0; i--) if (cinta[i].hasta < ahora && nCuadros - (cinta[i].c0 || 0) > 8) cinta.splice(i, 1);   /* 5 s y al menos 8 cuadros: se lee también a pocos fotogramas */
      const html = cinta.map(c => '<div class="' + c.tono + '">' + esc(c.t) + '</div>').join('');
      if ($('cinta').innerHTML !== html) $('cinta').innerHTML = html;
      if (avisoHasta && ahora > avisoHasta) { $('aviso').hidden = true; avisoHasta = 0; }
    }

    /* ---------- CG5a: despliegue «como en Total War» (ES0 §4; idea de Rome II, solo la idea) ----------
       Con cfg.desplegar y la batalla sin empezar: todo parado, tu zona en rojo en el suelo. Arrastrar un manípulo tuyo lo COLOCA allí
       (no marcha), «Formar…» cambia la forma al momento, tres plantillas de un toque. «Al combate» quita la zona y empieza. */
    const ZONA = { x0: -230, x1: 230, y0: -240, y1: -60 };   /* metros, tu lado (y negativo). Deja más de 140 m hasta el rival (licencia de juego) */
    let desp = false, zonaM = null, inicial = {};
    const clsDe = u => (((root.DATA || {}).UNITS || {})[u.tropa] || {}).cls || 'inf';
    const fuerzaDe = u => { const d = ((root.DATA || {}).UNITS || {})[u.tropa] || {}; return (u.linea >= 2 ? 100 : 0) + (d.atk || 0) + (d.def || 0); };
    function refresca() { previo = S.man.map(u => ({ x: u.x, y: u.y, a: u.a })); acum = 0; colocar(0, true); }
    function dentroZona(us) {   /* empuja el grupo entero dentro de la zona (sin cambiar sus distancias) */
      let l = 1e9, r = -1e9, b = 1e9, t = -1e9;
      for (const u of us) { const F = Sim.frente(u) / 2, D = Sim.fondo(u) / 2; l = Math.min(l, u.x - F); r = Math.max(r, u.x + F); b = Math.min(b, u.y - D); t = Math.max(t, u.y + D); }
      const dx = l < ZONA.x0 ? ZONA.x0 - l : r > ZONA.x1 ? ZONA.x1 - r : 0, dy = b < ZONA.y0 ? ZONA.y0 - b : t > ZONA.y1 ? ZONA.y1 - t : 0;
      for (const u of us) { u.x += dx; u.y += dy; }
    }
    function colocaDesp(dx, dy) {
      const us = sel.map(i => S.man[i]).filter(u => u && u.lado === 0); if (!us.length) return;
      for (const u of us) { u.x += dx; u.y += dy; u.dest = null; }   /* conserva hacia dónde mira (lo gira ⟲ ⟳) */
      dentroZona(us); refresca(); pintarHud(true);
    }
    /* girar lo elegido sobre su centro (d en radianes, positivo = a la izquierda). base: posiciones de partida (para el gesto de dos dedos) */
    function fotoSel() { return sel.map(i => S.man[i]).filter(u => u && u.lado === 0).map(u => ({ u, x: u.x, y: u.y, a: u.a })); }
    function giraDesp(base, d) {
      if (!base.length) return; let cx = 0, cy = 0; for (const b of base) { cx += b.x / base.length; cy += b.y / base.length; }
      const c = Math.cos(d), s = Math.sin(d);
      for (const b of base) { const dx = b.x - cx, dy = b.y - cy; b.u.x = cx + dx * c - dy * s; b.u.y = cy + dx * s + dy * c; b.u.a = b.a + d; b.u.dest = null; }
      dentroZona(base.map(b => b.u)); refresca(); pintarHud(true);
    }
    /* una o varias filas centradas: si no cabe a lo ancho, la que sobra va 30 m detrás y respalda a la de delante (relevo) */
    function filas(lista, y, hueco, ancho) {
      const r = []; let fila = [], w = 0;
      for (const u of lista) { const F = Sim.frente(u); if (fila.length && w + hueco + F > ancho) { r.push(fila); fila = []; w = 0; } w += (fila.length ? hueco : 0) + F; fila.push(u); }
      if (fila.length) r.push(fila);
      let delante = null, tot = 0;
      r.forEach((f, k) => {
        const tw = f.reduce((s, u) => s + Sim.frente(u), 0) + hueco * (f.length - 1); tot = Math.max(tot, tw); let x = -tw / 2;
        for (const u of f) { const F = Sim.frente(u); u.x = x + F / 2; u.y = y - 30 * k; u.a = Math.PI / 2; x += F + hueco; u.linea = k + 1; u.dest = null;
          u.tras = -1; if (delante) { let m = -1, d = 1e9; for (const v of delante) { const dd = Math.abs(v.x - u.x); if (dd < d) { d = dd; m = v.id; } } u.tras = m; } }
        delante = f;
      });
      return tot;
    }
    function plantilla(k) {
      const mios = S.man.filter(u => u.lado === 0 && vivo(u));
      for (const u of mios) delete u.grupo;
      if (k === 'inicial') { for (const u of mios) { const p = inicial[u.id]; if (p) Object.assign(u,p,{dest:null}); } refresca(); pintarHud(true); return; }
      const inf = mios.filter(u => !['cav', 'ele', 'rng'].includes(clsDe(u))), tiro = mios.filter(u => clsDe(u) === 'rng'), cab = mios.filter(u => clsDe(u) === 'cav'), ele = mios.filter(u => clsDe(u) === 'ele');
      const Y = -120, ANCHO = 330;
      let W;
      if (k === 'linea') { inf.sort((a, b) => a.x - b.x); W = filas(inf, Y, 4, ANCHO); }
      else {   /* alas fuertes: lo más fuerte a los lados y un poco adelantado; el centro, más ligero */
        inf.sort((a, b) => fuerzaDe(b) - fuerzaDe(a));
        const nAla = Math.min(Math.floor(inf.length / 2), Math.max(2, Math.round(inf.length / 3))), alas = inf.slice(0, nAla), centro = inf.slice(nAla);
        const Wc = filas(centro, Y, 4, 170); W = Wc;
        const iz = alas.filter((u, i) => i % 2 === 0), de = alas.filter((u, i) => i % 2 === 1);
        for (const [grupo, lado] of [[iz, -1], [de, 1]]) { let x = Wc / 2 + 8; for (const u of grupo) { const F = Sim.frente(u); u.x = lado * (x + F / 2); u.y = Y + 14; u.a = Math.PI / 2; u.linea = 1; u.tras = -1; u.dest = null; x += F + 4; W = Math.max(W, 2 * x); } }
      }
      if (ele.length) filas(ele, Y + 24, 12, ANCHO);
      if (tiro.length) filas(tiro, Y + 42, 14, ANCHO);
      cab.forEach((u, i) => { const lado = i % 2 ? 1 : -1, j = Math.floor(i / 2); u.x = lado * (W / 2 + 26 + j * 30); u.y = k === 'alas' ? Y + 14 : Y; u.a = Math.PI / 2; u.linea = 4; u.tras = -1; u.dest = null; });
      for (const u of mios) { const F = Sim.frente(u) / 2, D = Sim.fondo(u) / 2; u.x = Math.max(ZONA.x0 + F, Math.min(ZONA.x1 - F, u.x)); u.y = Math.max(ZONA.y0 + D, Math.min(ZONA.y1 - D, u.y)); }
      const Wt = Math.max(60, W); for (const u of mios) u.ala = u.x < -Wt / 6 ? 0 : u.x > Wt / 6 ? 2 : 1;
      refresca(); pintarHud(true);
    }
    function empiezaDesp() {
      desp = S.enDespliegue = true; pausa(true); $('enpausa').hidden = true; $('desp').hidden = false;
      for (const u of S.man) if (u.lado === 0) inicial[u.id] = { x: u.x, y: u.y, a: u.a, ala: u.ala, linea: u.linea, tras: u.tras };
      const w = ZONA.x1 - ZONA.x0, h = ZONA.y1 - ZONA.y0, g = new THREE.PlaneGeometry(w, h);
      zonaM = new THREE.Group();
      const piso = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#e0483a', transparent: true, opacity: 0.14, depthWrite: false }));
      const borde = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: '#ffb3a8', transparent: true, opacity: 0.9 }));
      for (const m of [piso, borde]) { m.rotation.x = -Math.PI / 2; m.position.set((ZONA.x0 + ZONA.x1) / 2, 0.05, -(ZONA.y0 + ZONA.y1) / 2); m.renderOrder = 2; zonaM.add(m); }
      escena.add(zonaM);
      cinta.push({ t: CON_RATON ? 'Coloca tu ejército: recuadro con el izquierdo para elegir, arrastra con el derecho para dibujar el frente' : 'Coloca tu ejército: toca un manípulo y arrástralo. «Al combate» cuando esté listo', tono: '', hasta: performance.now() + 9000 });
      pintarHud(true);
    }
    function alCombate() {
      if (!desp) return; desp = false; delete S.enDespliegue; sel = []; verFormas = false; $('desp').hidden = true;
      cinta.length=0;
      if (zonaM) { escena.remove(zonaM); zonaM.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); zonaM = null; }
      pausa(false); pintarHud(true);guarda();
      if (DU && !S.arenga && S.t === 0) arengar();
      else cinta.push({ t: CON_RATON ? '¡Al combate! Elige con el izquierdo y manda con el derecho' : '¡Al combate! Toca un manípulo tuyo y arrástralo para mandarlo', tono: '', hasta: performance.now() + 6000 });
    }
    $('mezclar').addEventListener('click',()=>{
      if(!desp||!lista)return;
      mods.organizar(el,S,Sim,RETRATO,()=>{sel=[];refresca();pintarHud(true);guarda();});
    });
    $('desp').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !lista || !desp) return; if (b.dataset.pl) plantilla(b.dataset.pl); else if (b.id === 'mn-desp-go') alCombate(); });
    salidas.push(() => { if (zonaM) { escena.remove(zonaM); zonaM = null; } });

    /* ---------- tocar y arrastrar (no depende de los fotogramas: todo va por eventos del dedo) ---------- */
    const RC = new THREE.Raycaster(), PL = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), V2 = new THREE.Vector2(), HIT = new THREE.Vector3();
    function suelo(cx, cy) { const r = lienzo.getBoundingClientRect(); V2.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); RC.setFromCamera(V2, camara); return RC.ray.intersectPlane(PL, HIT) ? { x: HIT.x, y: -HIT.z } : null; }
    /* el manípulo bajo el dedo: dentro de su rectángulo (con margen) o, si no, el más cercano en pantalla a menos de 30 px */
    const huyeMio = u => u.lado === 0 && u.estado === 'roto';   /* UNA-3c: a los tuyos que huyen también se les toca */
    function manipuloEn(cx, cy, soloLado, rotos) {
      const p = suelo(cx, cy); let mejor = null, md = 1e9;
      const vale = u => (vivo(u) || (rotos && huyeMio(u))) && (soloLado === undefined || u.lado === soloLado);
      if (p) for (const u of S.man) {
        if (!vale(u)) continue;
        const c = Math.cos(u.a), s = Math.sin(u.a), dx = p.x - u.x, dy = p.y - u.y, lx = dx * s - dy * c, ly = dx * c + dy * s;
        if (Math.abs(lx) < Sim.frente(u) / 2 + 3 && Math.abs(ly) < Sim.fondo(u) / 2 + 3) { const d = Math.hypot(dx, dy); if (d < md) { md = d; mejor = u; } }
      }
      if (mejor) return mejor;
      const r = lienzo.getBoundingClientRect();
      for (const u of S.man) {
        if (!vale(u)) continue;
        V3.set(u.x, 1, -u.y).project(camara); if (V3.z > 1) continue;
        const d = Math.hypot(r.left + (V3.x + 1) / 2 * r.width - cx, r.top + (1 - V3.y) / 2 * r.height - cy); if (d < 30 && d < md) { md = d; mejor = u; }
      }
      return mejor;
    }
    const dedos = new Map(); let gesto = null, tLargo = 0;
    function abajo(e) {
      if (!lista) return;
      if (apie) return; lienzo.setPointerCapture && lienzo.setPointerCapture(e.pointerId); if (cine) cine.toca();
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (dedos.size === 2) { const [a, b] = [...dedos.values()]; gesto = { tipo: 'pellizco', d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, cd: cam.d, ang0: Math.atan2(b.y - a.y, b.x - a.x), base: desp ? fotoSel() : [], gira: false }; arrastre = null; return; }
      if (dedos.size > 2) return;
      const u = manipuloEn(e.clientX, e.clientY, 0), p = suelo(e.clientX, e.clientY);
      if (e.pointerType === 'mouse' && oficial == null && S.fase !== 'fin') {   /* BT7: con ratón, como en Total War */
        const g0 = { x0: e.clientX, y0: e.clientY, p0: p, movido: false, mas: e.shiftKey || e.ctrlKey, t0: performance.now() };
        if (e.button === 1) { e.preventDefault(); gesto = Object.assign(g0, { tipo: 'camara', raton: true }); return; }
        if (e.button === 2) { gesto = Object.assign(g0, { tipo: 'mando' }); return; }
        if (!(u && (sel.includes(u.id) || desp)) || g0.mas) { gesto = Object.assign(g0, { tipo: 'caja', base: g0.mas ? sel.slice() : [] }); return; }
      }
      if (desp && u && !sel.includes(u.id)) { sel = varios ? sel.concat([u.id]) : [u.id]; verFormas = false; pintarHud(true); }   /* CG5a: en el despliegue se coge y se arrastra de una vez */
      if (u && sel.includes(u.id) && S.fase !== 'fin') gesto = { tipo: 'orden', x0: e.clientX, y0: e.clientY, p0: p, movido: false, t0: performance.now() };
      else gesto = { tipo: 'camara', x0: e.clientX, y0: e.clientY, p0: p, movido: false, t0: performance.now() };
      const g = gesto; clearTimeout(tLargo);   /* UNA-3b: dedo quieto ~0,5 s con algo elegido: «Después…» */
      if (sel.length && S.fase !== 'fin') tLargo = setTimeout(() => { if (gesto === g && !g.movido && dedos.size === 1 && e.pointerType !== 'mouse') { g.largo = true; arrastre = null; abreDespues(g.x0, g.y0); } }, 520);
    }
    function mueve(e) {
      if (e.pointerType === 'mouse' && !gesto) { sobre(e); return; }
      if (!dedos.has(e.pointerId) || !gesto) return; dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (gesto.tipo === 'pellizco' && dedos.size >= 2 && gesto.base.length) {   /* CG5a: al desplegar, girar los dedos gira lo elegido (si no giran, es zoom) */
        const [a, b] = [...dedos.values()]; let d = Math.atan2(b.y - a.y, b.x - a.x) - gesto.ang0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
        if (gesto.gira || Math.abs(d) > 0.15) { gesto.gira = true; giraDesp(gesto.base, -d); return; }
      }
      if (gesto.tipo === 'pellizco') { if (dedos.size < 2) return; if (cine) cine.libre(); const [a, b] = [...dedos.values()]; cam.d = gesto.cd * gesto.d0 / (Math.hypot(a.x - b.x, a.y - b.y) || 1); ponCamara(); return; }
      if (!gesto.movido && Math.hypot(e.clientX - gesto.x0, e.clientY - gesto.y0) < (e.pointerType === 'mouse' ? 5 : 10)) return; gesto.movido = true;
      if (gesto.tipo === 'caja') { pintaCaja(gesto, e.clientX, e.clientY); return; }
      if (gesto.tipo === 'mando') { const p = suelo(e.clientX, e.clientY); if (p && gesto.p0 && sel.length) arrastre = { linea: enFrente(gesto.p0, p), dx: 0, dy: 0, a: 0 }; return; }
      if (gesto.tipo === 'camara') { if (!gesto.p0) return; if (cine) cine.libre(); const p = suelo(e.clientX, e.clientY); if (!p) return; cam.x += gesto.p0.x - p.x; cam.z -= gesto.p0.y - p.y; ponCamara(); return; }
      const p = suelo(e.clientX, e.clientY); if (!p || !gesto.p0) return;
      const dx = p.x - gesto.p0.x, dy = p.y - gesto.p0.y, u0 = S.man[sel[0]];
      let a = Math.atan2(dy, dx); if (u0 && Math.cos(a - u0.a) < -0.3) a = u0.a;       /* hacia atrás: retroceden mirando al enemigo */
      if (desp && u0) a = u0.a;   /* CG5a: al colocar, siguen mirando a donde miraban */
      arrastre = { dx, dy, a, cx: e.clientX, cy: e.clientY };
    }
    function arriba(e) {
      if (!dedos.has(e.pointerId)) return; dedos.delete(e.pointerId);
      const g = gesto; if (dedos.size > 0) { if (g && g.tipo === 'pellizco') gesto = null; return; }
      gesto = null; clearTimeout(tLargo); if (!g || g.largo) { arrastre = null; return; }
      if (g.tipo === 'caja') { caja.hidden = true; if (!g.movido && e.type !== 'pointercancel') clicIzq(e, g); return; }
      if (g.tipo === 'mando') { const L = arrastre && arrastre.linea; arrastre = null; if (e.type === 'pointercancel') return; if (g.movido && L) mandaFrente(L); else if (!g.movido) clicDer(e); return; }
      if (g.raton) return;
      if (g.tipo === 'orden' && g.movido && arrastre) {
        const ar = arrastre; arrastre = null;
        if (desp) { colocaDesp(ar.dx, ar.dy); return; }   /* CG5a: colocar, no marchar */
        const ene = manipuloEn(e.clientX, e.clientY, 1);
        if (ene) { if (modoDespues) despues({ tipo: 'cargar', objetivo: ene.id }); else ordenar({ tipo: 'cargar', objetivo: ene.id }); return; }
        if (Math.hypot(ar.dx, ar.dy) < 3) return;
        let cx = 0, cy = 0; const us = sel.map(i => S.man[i]); for (const u of us) { cx += u.x / us.length; cy += u.y / us.length; }
        if (modoDespues) despues({ tipo: 'mover', x: cx + ar.dx, y: cy + ar.dy, a: ar.a }); else ordenar({ tipo: 'mover', x: cx + ar.dx, y: cy + ar.dy, a: ar.a }); return;
      }
      arrastre = null;
      if (g.movido || g.tipo === 'pellizco') return;
      if (e.pointerType === 'mouse' && oficial == null) { clicIzq(e, g); return; }
      tocar(e.clientX, e.clientY);
    }
    /* ---------- BT7: el ratón como en Total War ----------
       Izquierdo: clic elige; arrastrar hace un recuadro y elige a los que coge (Mayús o Ctrl suman); dos clics, todos los de esa clase.
       Derecho: clic en el suelo, marchar (dos clics, a la carrera); en un enemigo, cargar; arrastrar dibuja el frente donde formarán.
       Botón central o W A S D: mover la vista. El dedo sigue como estaba */
    const caja = document.createElement('div'); caja.id = 'mn-caja'; caja.hidden = true; el.appendChild(caja);
    function pintaCaja(g, x, y) {
      const r = el.getBoundingClientRect(), l = Math.min(g.x0, x), t = Math.min(g.y0, y), w = Math.abs(x - g.x0), h = Math.abs(y - g.y0);
      caja.hidden = false; caja.style.left = l - r.left + 'px'; caja.style.top = t - r.top + 'px'; caja.style.width = w + 'px'; caja.style.height = h + 'px';
      const q = lienzo.getBoundingClientRect(), dentro = [];
      for (const u of S.man) {   /* coge al manípulo si el recuadro toca su centro o alguno de sus hombres de las esquinas */
        if (u.lado !== 0 || !vivo(u)) continue; const c = Math.cos(u.a), s = Math.sin(u.a), F = Sim.frente(u) * 0.35, D = Sim.fondo(u) * 0.35;
        for (const [i, j] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          V3.set(u.x + s * F * i + c * D * j, 1, -(u.y - c * F * i + s * D * j)).project(camara); if (V3.z > 1) continue;
          const px = q.left + (V3.x + 1) / 2 * q.width, py = q.top + (1 - V3.y) / 2 * q.height;
          if (px >= l && px <= l + w && py >= t && py <= t + h) { dentro.push(u.id); break; }
        }
      }
      const nuevo = g.base.concat(dentro.filter(i => !g.base.includes(i)));
      if (nuevo.join() !== sel.join()) { sel = nuevo; modoDespues = null; verFormas = false; pintarHud(true); }
    }
    let clicT = 0, clicId = -1, derT = 0;
    function clicIzq(e, g) {
      if (modoDespues) { tocar(e.clientX, e.clientY); return; }
      const u = manipuloEn(e.clientX, e.clientY, undefined, true), ahora = e.timeStamp;
      if (!u) { if (!g.mas) sel = []; }
      else if (u.lado === 1) aviso(u.nom + ' (enemigo): ' + Math.round(u.n) + ' hombres' + (sel.length ? '. Clic derecho para cargar' : ''));
      else if (clicId === u.id && ahora - clicT < 450) sel = S.man.filter(v => v.lado === 0 && vivo(v) && v.tropa === u.tropa).map(v => v.id);
      else if (g.mas || varios) sel = sel.includes(u.id) ? sel.filter(i => i !== u.id) : sel.concat([u.id]);
      else { sel = [u.id]; if (!desp) aviso(u.nom + (huyeMio(u) ? ': huyen. Clic derecho donde deban rehacerse' : ': clic derecho para mandarlos')); }
      clicId = u ? u.id : -1; clicT = ahora; verFormas = false; cierraDespues(); pintarHud(true);
    }
    function clicDer(e) {
      if (!sel.length) { aviso('Elige antes a quién mandas'); return; }
      const p = suelo(e.clientX, e.clientY), us = sel.map(i => S.man[i]), ahora = e.timeStamp, doble = ahora - derT < 450; derT = ahora; if (!p) return;
      if (desp) { let x = 0, y = 0; for (const v of us) { x += v.x / us.length; y += v.y / us.length; } colocaDesp(p.x - x, p.y - y); return; }
      const ene = manipuloEn(e.clientX, e.clientY, 1); if (modoDespues || ene || us.some(huyeMio)) { const v0 = varios; varios = false; mandaEn(p, ene); varios = v0; return; }
      mandaEn(p, null, doble);
    }
    function mandaEn(p, ene, corre) {
      const us = sel.map(i => S.man[i]), rotos = us.filter(huyeMio);
      if (rotos.length) { if (ene) aviso('Huyen: primero tienen que rehacerse'); else if (!ordenar({ tipo: 'rehacer', x: p.x, y: p.y, ids: rotos.map(u => u.id) })) aviso('Se rehacen allí'); if (rotos.length === us.length) return; }
      const ids = us.filter(u => !huyeMio(u)).map(u => u.id);
      if (ene) { if (modoDespues) despues({ tipo: 'cargar', objetivo: ene.id }); else ordenar({ tipo: 'cargar', objetivo: ene.id, ids }); return; }
      let x0 = 0, y0 = 0; for (const i of ids) { x0 += S.man[i].x / ids.length; y0 += S.man[i].y / ids.length; }
      let a = Math.atan2(p.y - y0, p.x - x0); if (Math.cos(a - S.man[ids[0]].a) < -0.3) a = S.man[ids[0]].a;
      if (modoDespues) { despues({ tipo: 'mover', x: p.x, y: p.y, a }); return; }
      const o = { tipo: 'mover', x: p.x, y: p.y, a, ids }; if (corre) { o.vel = ids.every(i => clsDe(S.man[i]) === 'cav') ? 7 : 3.4; aviso('¡A la carrera!'); }
      ordenar(o);
    }
    /* el frente de A a B: los elegidos, repartidos a lo largo de la línea y mirando al frente; si no caben, en varias filas */
    function enFrente(A, B) {
      const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, tx = dx / L, ty = dy / L, a = Math.atan2(tx, -ty), us = sel.map(i => S.man[i]).filter(u => u && vivo(u));   /* dibujando de izquierda a derecha, miran hacia delante */
      us.sort((p, q) => p.x * tx + p.y * ty - q.x * tx - q.y * ty);
      const H = 4, max = Math.max(L, ...us.map(u => Sim.frente(u))), R = []; let fila = [], w = 0;
      for (const u of us) { const F = Sim.frente(u); if (fila.length && w + H + F > max + 1) { R.push([fila, w]); fila = []; w = 0; } w += (fila.length ? H : 0) + F; fila.push(u); }
      if (fila.length) R.push([fila, w]);
      const r = [], ca = Math.cos(a), sa = Math.sin(a); let atras = 0;
      for (const [f, tot] of R) {
        const hueco = f.length > 1 ? Math.min(40, H + Math.max(0, L - tot) / (f.length - 1)) : 0, lar = f.reduce((s, u) => s + Sim.frente(u), 0) + hueco * (f.length - 1); let s = L / 2 - lar / 2;
        for (const u of f) { const F = Sim.frente(u); r.push({ id: u.id, x: A.x + tx * (s + F / 2) - ca * atras, y: A.y + ty * (s + F / 2) - sa * atras, a }); s += F + hueco; }
        atras += Math.max(...f.map(u => Sim.fondo(u))) + 10;
      }
      return r;
    }
    function mandaFrente(L) {
      if (!L.length) return;
      if (desp) { const us = L.map(q => { const u = S.man[q.id]; u.x = q.x; u.y = q.y; u.a = q.a; u.dest = null; return u; }); dentroZona(us); refresca(); pintarHud(true); return; }
      let no = ''; for (const q of L) no = Sim.ordenar(S, { tipo: 'mover', lado: 0, ids: [q.id], x: q.x, y: q.y, a: q.a }) || no;
      if (no) aviso(no); else { aviso('Forman en ese frente'); grita('mover'); } pintarHud(true);
    }
    /* el que está bajo el ratón se marca, y el puntero dice qué pasará */
    let sobreT = 0;
    function sobre(e) {
      const t = performance.now(); if (t - sobreT < 60 || !lista || apie || oficial != null) return; sobreT = t;
      const u = manipuloEn(e.clientX, e.clientY, undefined, true); encima = u ? u.id : -1;
      const c = u && u.lado === 1 && sel.length ? 'crosshair' : u && u.lado === 0 ? 'pointer' : 'default'; if (lienzo.style.cursor !== c) lienzo.style.cursor = c;
    }
    el.addEventListener('contextmenu', e => { if (e.target === lienzo || e.target === caja) e.preventDefault(); });
    lienzo.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); });
    lienzo.addEventListener('pointerleave', () => { encima = -1; });
    /* UNA-3a (la colina, D3): toca un manípulo tuyo y luego el sitio (marcha) o un enemigo (carga). Volver a tocar el elegido lo suelta.
       Con «Después…» elegido, el toque siguiente no manda ya: deja la orden pendiente (UNA-3b). A uno que huye: el sitio donde rehacerse */
    function tocar(cx, cy) {
      const u = manipuloEn(cx, cy, undefined, true);
      if (desp && !(u && u.lado === 0)) { if (u) aviso(u.nom + ' (enemigo): ' + Math.round(u.n) + ' hombres'); else sel = []; verFormas = false; pintarHud(true); return; }   /* CG5a: al desplegar solo se elige y se arrastra; nada de órdenes */
      const rotoSel = sel.length === 1 && S.man[sel[0]] && huyeMio(S.man[sel[0]]);
      if (u && u.lado === 0 && !(modoDespues && sel.length && !sel.includes(u.id))) {
        if (varios) sel = sel.includes(u.id) ? sel.filter(i => i !== u.id) : sel.concat([u.id]);
        else if (sel.length === 1 && sel[0] === u.id) { sel = []; modoDespues = null; }
        else { sel = [u.id]; modoDespues = null; aviso(u.nom + (huyeMio(u) ? ': huyen. Toca dónde rehacerse' : ': toca dónde ir')); }
        verFormas = false; cierraDespues();
      } else if (u && u.lado === 1) {
        if (!sel.length) aviso(u.nom + ' (enemigo): ' + Math.round(u.n) + ' hombres');
        else if (rotoSel) aviso('Huyen: primero tienen que rehacerse');
        else if (modoDespues) despues({ tipo: 'cargar', objetivo: u.id });
        else ordenar({ tipo: 'cargar', objetivo: u.id });
      } else if (sel.length) {
        const p = suelo(cx, cy); if (!p) return;
        if (rotoSel) { if (!ordenar({ tipo: 'rehacer', x: p.x, y: p.y })) aviso('Se rehacen allí'); }
        else {
          let x0 = 0, y0 = 0; const us = sel.map(i => S.man[i]); for (const v of us) { x0 += v.x / us.length; y0 += v.y / us.length; }
          const ult = modoDespues ? finDe(us[0]) : null; if (ult) { x0 = ult.x; y0 = ult.y; }
          let a = Math.atan2(p.y - y0, p.x - x0); if (Math.cos(a - us[0].a) < -0.3) a = us[0].a;   /* hacia atrás: retroceden mirando al enemigo */
          if (modoDespues) despues({ tipo: 'mover', x: p.x, y: p.y, a }); else ordenar({ tipo: 'mover', x: p.x, y: p.y, a });
        }
      }
      pintarHud(true);
    }
    /* dónde acaba lo que ya tiene mandado (para que la flecha punteada salga del final de la anterior) */
    function finDe(u) {
      const c = u.cola || []; for (let i = c.length - 1; i >= 0; i--) { const q = c[i]; if (q.tipo === 'cargar') { const v = S.man[q.objetivo]; if (v) return v; } else return q; }
      if (u.orden === 'cargar' && S.man[u.obj]) return S.man[u.obj]; return u.dest || u;
    }
    /* UNA-3b: «Después…» (mantener el dedo o el botón de la ficha): tres opciones fijas; luego, un toque en el campo o en un enemigo */
    let modoDespues = null;
    const OPC_DESPUES = [['siempre', 'Cuando acabes, ve allí', 'al llegar o si huye su rival'], ['resisten', 'Si resisten, apoya este flanco', 'solo si siguen firmes'], ['flaquean', 'Si flaquean, retírate aquí', 'salta en cuanto duden']];
    const RUEGO = { siempre: 'Toca dónde ir después (o un enemigo)', resisten: 'Toca el flanco que deben apoyar', flaquean: 'Toca dónde retirarse si flaquean' };
    function abreDespues(cx, cy) {
      if (!sel.length || !sel.every(i => vivo(S.man[i]))) return;
      const m = $('despues'), r = el.getBoundingClientRect();
      m.innerHTML = '<h2>Después…</h2>' + OPC_DESPUES.map(([k, t, sub]) => '<button type="button" data-c="' + k + '">' + esc(t) + '<small>' + esc(sub) + '</small></button>').join('') + '<button type="button" class="b" data-c="">Cancelar</button>';
      m.hidden = false; const w = m.offsetWidth, h = m.offsetHeight;
      m.style.left = Math.round(Math.max(6, Math.min(r.width - w - 6, cx - r.left - w / 2))) + 'px'; m.style.top = Math.round(Math.max(48, Math.min(r.height - h - 150, cy - r.top - h - 24))) + 'px';
    }
    function cierraDespues() { $('despues').hidden = true; }
    $('despues').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; cierraDespues();
      modoDespues = b.dataset.c || null; if (modoDespues) aviso(RUEGO[modoDespues]); pintarHud(true);
    });
    function despues(orden) {
      const cond = modoDespues; modoDespues = null;
      const no = ordenar({ tipo: 'despues', cond, orden }); if (!no) aviso('Queda para después: ' + OPC_DESPUES.find(o => o[0] === cond)[1].toLowerCase());
      return no;
    }
    lienzo.addEventListener('pointerdown', abajo); lienzo.addEventListener('pointermove', mueve); lienzo.addEventListener('pointerup', arriba); lienzo.addEventListener('pointercancel', arriba);
    $('subir').addEventListener('click', subirColina);
    /* BT2: en el PC, el golpe también con las teclas 1 a 4 (y Esc sube a la colina) */
    const TECLA_DUELO = { Digit1: 'alto', Digit2: 'bajo', Digit3: 'escudo', Digit4: 'empuja', Numpad1: 'alto', Numpad2: 'bajo', Numpad3: 'escudo', Numpad4: 'empuja' };
    const teclas = e => {
      if(bloqueoCam()||e.target?.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||''))return;
      if(desp&&lista&&(e.code==='Enter'||e.code==='NumpadEnter')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
        e.preventDefault();if(!e.repeat)alCombate();return;
      }
      if(e.code==='KeyF'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!$('tecnica').hidden&&!$('frente').hidden){e.preventDefault();$('tecnica').click();return;}
      if (!el.isConnected) { window.removeEventListener('keydown', teclas); return; }
      if (e.code === 'F2' && lista) { e.preventDefault(); import('./taller-batalla.js').then(T => T.alterna(el, window.__mn)).catch(x => aviso('El Taller no se pudo abrir: ' + x.message)); return; }   /* BT3 */
      if (lista && !e.altKey && !e.metaKey && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '') && !(oficial != null && DUELO_BOTONES && TECLA_DUELO[e.code])) {   /* BT4 */
        if (CAM_K[e.code] && !e.ctrlKey) { e.preventDefault(); if (!e.repeat) moverCam(e.code); return; }
        if (e.repeat) return;
        if(e.code==='KeyV'&&!desp&&!e.ctrlKey&&!bloqueoCam()&&S.fase!=='fin'){
          e.preventDefault();if(oficial!=null)subirColina();else primeraFila();return;
        }
        if(!desp&&oficial==null&&!e.ctrlKey&&!$('frente').hidden){
          if(e.code==='Escape'&&!$('sectores').hidden){parteVisible(false);return;}
          if(e.code==='KeyP'&&!el.classList.contains('limpio')){e.preventDefault();$('fuerzas').click();return;}
          const grupo=['KeyJ','KeyK','KeyL','Semicolon'].indexOf(e.code);
          if(grupo>=0){e.preventDefault();enfocar(mods.leerFrente(S).sectores[grupo]?.ids||[]);return;}
        }
        const d = /^(?:Digit|Numpad)([1-6])$/.exec(e.code);
        if (d && !e.ctrlKey) { e.preventDefault(); const b = $('ordenes').children[+d[1] - 1]; if (b) { b.classList.add('pulsa'); setTimeout(() => b.classList.remove('pulsa'), 160); b.click(); } return; }
        if (e.code === 'Tab') { e.preventDefault(); const m = S.man.filter(u => u.lado === 0 && vivo(u)); if (m.length) { const i = m.findIndex(u => u.id === sel[0]); sel = [m[(i + (e.shiftKey ? -1 : 1) + m.length) % m.length].id]; verFormas = false; pintarHud(true); } return; }
        if (e.code === 'KeyA' && e.ctrlKey) { e.preventDefault(); sel = S.man.filter(u => u.lado === 0 && vivo(u)).map(u => u.id); verFormas = false; pintarHud(true); return; }
        if (e.code === 'Space') { e.preventDefault(); if(!desp)pausa(); return; }
        if (e.code === 'KeyH' && !e.ctrlKey) { el.classList.toggle('limpio'); aviso(el.classList.contains('limpio') ? 'Vista limpia: H para volver a ver los mandos' : 'Mandos a la vista'); return; }   /* BT5 */
        if (e.code === 'Escape' && oficial == null) { sel = []; verFormas = false; pintarHud(true); return; }
      }
      if (!lista || oficial == null || e.repeat || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) return;
      if (e.code === 'Escape') { subirColina(); return; }
      const k = DUELO_BOTONES && TECLA_DUELO[e.code]; if (!k) return; e.preventDefault();
      const b = $('duelo').querySelector('[data-duelo="' + k + '"]'); if (b) { b.classList.add('pulsa'); setTimeout(() => b.classList.remove('pulsa'), 160); }
      const no = tuDuelo(k); if (no) aviso(no);
    };
    window.addEventListener('keydown', teclas);
    /* BT4: la vista con W A S D o las flechas, suave mientras se tiene la tecla (más rápida de lejos) */
    const CAM_K = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0], KeyQ:[0,0,1], KeyE:[0,0,-1] }, teclasCam = new Set();
    let camRaf = 0, camT = 0;
    const bloqueoCam=()=>apie||cerrado||!el.isConnected||el.querySelector('dialog[open],.velo:not([hidden])');
    function moverCam(code){
      const vertical=CAM_K[code][2];
      if(!lista||bloqueoCam()||(oficial!=null&&!vertical)||teclasCam.has(code))return;
      if(oficial==null&&cine)cine.libre();
      // Un toque corto también desplaza la cámara si se suelta entre dos cuadros.
      if(vertical)ajustaAltura(vertical*.065);
      teclasCam.add(code);arrancaCam();
    }
    function arrancaCam() {
      if (camRaf) return; camT = performance.now();
      const paso = t => { const dt = Math.max(0,Math.min(0.08, (t - camT) / 1000)); camT = t; if (!teclasCam.size || bloqueoCam()) { camRaf = 0; teclasCam.clear(); return; }
        let dx=0,dz=0,dy=0;
        for(const k of teclasCam){dx+=CAM_K[k][0];dz+=CAM_K[k][1];dy+=CAM_K[k][2]||0;}
        if(oficial==null){
          const v=Math.max(20,cam.d*.6)*dt;
          cam.x+=dx*v;cam.z+=dz*v;
          if(!dy)ponCamara();
        }
        if(dy)ajustaAltura(dy*dt*1.25);
        camRaf=requestAnimationFrame(paso); };
      camRaf = requestAnimationFrame(paso);
    }
    const sueltaTecla = e => { if (!el.isConnected) { window.removeEventListener('keyup', sueltaTecla); return; } teclasCam.delete(e.code); };
    const detenerCam=()=>{teclasCam.clear();cancelAnimationFrame(camRaf);camRaf=0;};
    window.addEventListener('keyup',sueltaTecla);window.addEventListener('blur',detenerCam);
    salidas.push(()=>{detenerCam();window.removeEventListener('keydown',teclas);window.removeEventListener('keyup',sueltaTecla);window.removeEventListener('blur',detenerCam);});
    for(const b of $('altura').querySelectorAll('button')){
      const k=b.dataset.altura;
      b.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);moverCam(k);});
      b.addEventListener('lostpointercapture',()=>teclasCam.delete(k));
      b.addEventListener('click',e=>{if(!e.detail&&!bloqueoCam())ajustaAltura(CAM_K[k][2]*.1);});
    }
    $('duelo').addEventListener('pointerdown', e => { const b = e.target.closest('button[data-duelo]'); if (!b || !lista) return; e.preventDefault(); const no = tuDuelo(b.dataset.duelo); if (no) aviso(no); });   /* UNA-5: al apretar, sin esperar a soltar (el golpe sale ya) */
    lienzo.addEventListener('wheel', e => {
      e.preventDefault();if(apie)return;
      if(oficial!=null){
        if(!seguirChoque){if(e.deltaY>0)subirColina();return;}
        zoomChoque=Math.max(.68,zoomChoque*Math.exp(e.deltaY*.0012));
        if(zoomChoque>1.55)subirColina();
        return;
      }
      if(cine)cine.libre();
      cam.d*=Math.exp(e.deltaY*.0012);ponCamara();
    }, { passive:false });

    /* ---------- arriba: pausa, velocidad, retirarse ---------- */
    /* CG4b: la campaña guarda la batalla a mitad (cfg.guardar) para retomarla si se recarga la página: cada ~5 s de batalla,
       al pausar, al acabar y al ocultar la app. Un fallo al guardar no para la batalla. */
    let tGuarda = 0;
    function guarda() { if (!cfg.guardar || cerrado || !lista) return; try { cfg.guardar(S); } catch (e) { /* sin guardado: se sigue */ } tGuarda = 0; }
    const alOcultar = () => { if (document.visibilityState === 'hidden') guarda(); };
    window.addEventListener('pagehide', guarda); document.addEventListener('visibilitychange', alOcultar);
    salidas.push(() => { window.removeEventListener('pagehide', guarda); document.removeEventListener('visibilitychange', alOcultar); });
    function pausa(v) { const p = v === undefined ? !S.pausa : !!v; if (p !== S.pausa && S.fase !== 'fin') { Sim.ordenar(S, { tipo: 'pausa', valor: p }); if (p) guarda(); } $('pausa').textContent = S.pausa ? 'Seguir' : 'Pausa'; $('pausa').classList.toggle('on', S.pausa); $('enpausa').hidden = desp || !S.pausa; }
    $('pausa').addEventListener('click', () => { if (!lista) return; if (desp) { aviso('Pulsa «Al combate» para empezar'); return; } pausa(); });
    $('vel').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; vel = +b.dataset.v; for (const x of $('vel').children) x.classList.toggle('on', x === b); });
    let pausaAntes = false;
    /* UNA-5: las dos decisiones del general (una vez cada una; el simulador dice si aún se puede) */
    for (const k of ['augurio', 'devotio']) $(k).addEventListener('click', () => { if (!lista) return; const no = Sim.ordenar(S, { tipo: 'decision', lado: 0, cual: k }); if (no) aviso(no); else { const So = root.Sonido; if (So && So.cuerno) So.cuerno(0.8); if (k === 'devotio') grita('cargar'); } pintaDecisiones(); });
    function pintaDecisiones() { for (const k of ['augurio', 'devotio']) { const b = $(k), no = Sim.puede(S, { tipo: 'decision', lado: 0, cual: k }); b.classList.toggle('no', !!no); b.disabled = /una vez|terminado/.test(no); } }
    $('retirar').addEventListener('click', () => { if (!lista || S.fase === 'fin') return; pausaAntes = S.pausa; pausa(true); $('salir').hidden = false; });
    $('salir-no').addEventListener('click', () => { $('salir').hidden = true; pausa(pausaAntes); });
    $('salir-si').addEventListener('click', () => { $('salir').hidden = true; Sim.retirarse(S); finYa(); });
    $('seguir').addEventListener('click', terminar);

    /* ---------- fin ---------- */
    let finVisto = false, tFin = 0;
    function finYa() {
      if (finVisto) return; finVisto = true; clearTimeout(tFin); guarda();
      const R = S.resultado || { como: 'retirada', motivo: '', t: S.t, bajas: [0, 0], inicial: [0, 0] }, mil = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      $('fin-t').textContent = { victoria: 'Victoria', derrota: 'Derrota', retirada: 'Retirada' }[R.como] || 'Fin';
      $('fin-p').textContent = R.motivo || '';
      const m = Math.floor(R.t / 60), s = Math.round(R.t % 60);
      const ob = l => { const w = R.muertos && R.heridos ? 'muertos ' + mil(R.muertos[l]) + ' · heridos ' + mil(R.heridos[l]) : mil(R.bajas[l]) + ' de ' + mil(R.inicial[l]);
        const gana = (R.como === 'victoria' ? 0 : 1) === l, ex = !R.heridos ? '' : gana ? (R.recuperados ? ' (' + mil(R.recuperados) + ' recuperados)' : '') : (l === 0 ? R.cautivos : R.prisioneros) ? ' (' + mil(l === 0 ? R.cautivos : R.prisioneros) + ' prisioneros)' : '';
        return w + ex; };
      $('fin-c').innerHTML = '<span>Tus bajas</span><b>' + ob(0) + '</b><span>Bajas del enemigo</span><b>' + ob(1) + '</b>' + (R.como === 'victoria' && R.prisioneros ? '<span>Prisioneros</span><b>' + mil(R.prisioneros) + '</b>' : '') + '<span>Duración</span><b>' + m + ' min ' + s + ' s</b>';
      if (apie) subir(); $('fin').hidden = false; $('abajo').hidden = true; sel = [];
    }

    /* ---------- el tiempo: pasos fijos del simulador; dt acotado ---------- */
    function pasoSim() { previo = S.man.map(u => ({ x: u.x, y: u.y, a: u.a })); Sim.avanzar(S, PASO); }
    function avanza(dtReal) {
      const dt = S.pausa || S.fase === 'fin' ? 0 : Math.min(0.1, dtReal) * vel;
      if (dt > 0) { acum += dt; let k = 0; while (acum >= PASO && k++ < 8) { acum -= PASO; pasoSim(); } if (acum > PASO) acum = PASO; }
      Tv += dt; colocar(dt, false); if (!PAREJAS && LUCHA && dt > 0) LUCHA.paso(figs, Tv); if (FF && dt > 0) FF.paso(figs, dt, leeFig); if (PAREJAS && LUCHA && dt > 0) { if (FF) suaviza(dt); LUCHA.paso(figs, Tv); }   /* en pareja, después de la física: así sabe dónde se ve a cada uno */
      if (cfg.guardar && dt > 0) { tGuarda += dt; if (tGuarda >= 5) guarda(); }
      if (S.fase === 'fin' && !finVisto && !tFin) tFin = setTimeout(finYa, 1500);
    }
    /* UNA-4 (adelantado, usuario 10/12: «al darle al oficial y bajar a pie cambian los enemigos y cambia todo»): los ojos del oficial
       son una cámara en ESTA escena, detrás del primero de su manípulo, como en la colina. Mismos soldados, mismo campo, misma luz. */
    function verOficial(id) { const u = S.man[id]; if (!u || u.lado !== 0) return 'Solo con los tuyos'; oficial = id; ofT = 0; if (cine) cine.libre(); $('subir').hidden = false; $('duelo').hidden = !DUELO_BOTONES; el.classList.add('oficial'); pintarHud(true); return ''; }
    /* UNA-5 · TU DUELO en «Ojos del oficial»: el primero de tu manípulo con rival lo llevas tú (pegar alto o bajo, alzar el escudo, empujar con él);
       los demás siguen solos. Si tu golpe entra (el otro lo encaja o se tambalea), cae un enemigo de verdad en el simulador; si te lo para, te quedas
       un momento al descubierto. Tiempos: los de js/gfx/lucha.js (armar, golpe, parada), un poco más rápidos porque lo decides tú (js/batalla/duelo.js, armaTu) */
    let ofFig = null, ofCuenta = { entra: 0, para: 0 };
    const DUR_TU = { arma: 0.28, armaB: 0.22, para: 0.42, carga: 0.2 };
    function tuDuelo(k) {
      const f = ofFig, d = f && f.du; if (!f || f.est !== 0 || !d || !d.rival || !f.lucha) return 'Aún no hay nadie delante: manda avanzar a tu manípulo';
      const libre = d.st === 'guardia' || d.st === 'rehace' || d.st === 'recupera' || (k === 'escudo' && (d.st === 'arma' || d.st === 'armaB'));
      if (!libre) return '';
      const pon = (st, extra) => Object.assign(d, { st, t0: Tv, dur: DUR_TU[st], pegado: false, tu: true }, extra || {});
      if (k === 'escudo') { pon('para'); d.escudoHasta = Tv + 0.7; } else if (k === 'empuja') pon('carga', { empuja: true }); else pon(k === 'bajo' ? 'armaB' : 'arma', { alt: k, empuja: false });
      return '';
    }
    /* BT2 (orden de Ale, 11/12): en la batalla de verdad, «Ojos del oficial» es solo la cámara de cerca: la primera fila lucha sola y no hay
       botones de golpe. El duelo a mano (Pegar alto/bajo, Escudo, Empujar, teclas 1-4) se guarda entero para otro modo: ?duelo=botones */
    const DUELO_BOTONES = /[?&]duelo=botones/.test(location.search);
    function tickOficial() {
      const u = oficial != null && S.man[oficial], m = u && mans[oficial]; if (!m) { ofFig = null; return; }
      if (!ofFig || ofFig.est !== 0 || ofFig.m !== oficial || !ofFig.lucha) { ofFig = null; for (const f of m.vivos) if (f.lucha && f.du && f.du.rival) { ofFig = f; break; } }
      const f = ofFig, d = f && f.du; if (!d || !DUELO_BOTONES) return;   /* BT2: sin los botones, tu hombre lucha solo como los demás */
      if (d.st === 'guardia') d.espera = Tv + 9;   /* no ataca solo: lo decides tú */
      if (d.st === 'encaja' && Tv < (d.escudoHasta || 0)) { d.escudoHasta = 0; Object.assign(d, { st: 'para', t0: Tv, dur: 0.3 }); ofCuenta.paras = (ofCuenta.paras || 0) + 1; const g = d.rival; if (g && g.du && g.est === 0) Object.assign(g.du, { st: 'encaja', t0: Tv, dur: 0.6, lado: -1 }); }   /* alzaste a tiempo: lo paras y el otro queda abierto */
      if ((d.st === 'golpe' || d.st === 'empuje') && d.tu && d.pegado && !d.contado) {
        d.contado = true; const g = d.rival, gs = g && g.du && g.du.st;
        if (gs === 'encaja' || gs === 'tambalea') { ofCuenta.entra++; siente(d.empuja ? 'empujas' : 'entra'); const e = S.man[g.m]; if (e && e.n > 1 && !d.empuja) { e.n -= 1; e.muertos = (e.muertos || 0) + 0.5; e.her = (e.her || 0) + 0.5; } }
        else if (gs === 'para') { ofCuenta.para++; siente('te-paran'); if (Math.random() < 0.5) Object.assign(d, { st: 'encaja', t0: Tv + 0.1, dur: 0.5, lado: 1, sentido: true }); }
      }
      if (d.st !== 'golpe' && d.st !== 'empuje') d.contado = false;
      /* PULIR-3: lo que te pasa a ti: paras a tiempo, o te dan */
      if (d.st !== ofAntes) { if (d.st === 'para' && ofCuenta.paras !== ofParasAntes) siente('paras'); else if ((d.st === 'encaja' || d.st === 'tambalea') && !d.sentido) siente('te-dan'); d.sentido = false; ofAntes = d.st; ofParasAntes = ofCuenta.paras; }
    }
    /* PULIR-3 (usuario 11/12: «que el golpe se sienta»): cada golpe de tu duelo se nota en tres cosas a la vez:
       la cámara da un respingo (fuerte si te dan, corto si pegas), suena seco (tajo, escudo, quejido) y la pantalla parpadea
       (blanco si entra tu golpe, dorado si paras, rojo si te dan). Solo en «Ojos del oficial»; desde la colina no cambia nada. */
    let ofAntes = null, ofParasAntes = 0; const ofSentido = {};
    const SACUDE = { 'entra': [0.10, 'blanco'], 'empujas': [0.07, 'blanco'], 'paras': [0.08, 'oro'], 'te-paran': [0.05, ''], 'te-dan': [0.22, 'rojo'] };
    const sac = { a: 0, t0: 0 };
    function siente(k) {
      const c = SACUDE[k]; if (!c) return; ofSentido[k] = (ofSentido[k] || 0) + 1;
      sac.a = Math.max(sac.a * Math.exp(-(performance.now() - sac.t0) / 110), c[0]); sac.t0 = performance.now();
      const fl = $('golpe'); if (fl && c[1]) { fl.className = ''; void fl.offsetWidth; fl.className = c[1]; }
      const So = root.Sonido; if (!So || !So.muestra || !So.tiene) return;
      const m = (g, o) => { if (So.tiene(g)) So.muestra(g, o); };
      try {
        if (k === 'entra') { m('tajo', { v: 1, vel: 0.9 + Math.random() * 0.2 }); m('herido', { v: 0.7, retraso: 0.06 }); }
        else if (k === 'empujas') { m('empuje', { v: 1 }); m('escudo', { v: 0.6, retraso: 0.03 }); }
        else if (k === 'paras' || k === 'te-paran') { m('escudo', { v: 1, vel: 0.85 + Math.random() * 0.2 }); m('hierro', { v: 0.6, retraso: 0.02 }); }
        else if (k === 'te-dan') { m('escudo', { v: 0.8, vel: 0.75 }); m('esfuerzo', { v: 0.9, retraso: 0.05 }); }
      } catch (e) { /* sin sonido */ }
    }
    function sacudir() {
      if (!sac.a) return; const t = (performance.now() - sac.t0) / 1000, a = sac.a * Math.exp(-t * 9) * TALLA;
      if (a < 0.004 * TALLA) { sac.a = 0; return; }
      const w = t * 52; camara.position.x += Math.sin(w * 1.3) * a; camara.position.y += Math.cos(w * 1.7) * a * 0.7; camara.position.z += Math.sin(w * 0.9 + 1) * a;
    }
    let seguirChoque=false,tomaChoque=null,ultimoChoque=-10,zoomChoque=1;
    function primeraFila(){
      const rango=u=>Number(!!S.cont?.[u.id]?.some(c=>mods.cercano.enPrimera(S.man[c.id])))*8+
        Number(mods.cercano.enPrimera(u))*4+Number(sel.includes(u.id))*2+Number(!!S.cont?.[u.id]?.length);
      const primera=S.man.filter(u=>!u.lado&&vivo(u)).sort((a,b)=>rango(b)-rango(a)||b.y-a.y)[0];
      if(!primera)return;
      parteVisible(false);cierraDespues();
      zoomChoque=cotaOficial=1;seguirChoque=true;tomaChoque=null;
      verOficial(primera.id);
    }
    $('choque').addEventListener('click',primeraFila);
    function subirColina() { if (oficial == null) return; seguirChoque=false;tomaChoque=null; oficial = null; $('subir').hidden = true; $('duelo').hidden = true; el.classList.remove('oficial'); ponCamara(); pintarHud(true); }
    // Mirar a lo largo de la línea desde un flanco despejado. Elige un nuevo
    // encuadre cuando cae la pareja, sin cruzar el campo a toda velocidad.
    function camChoque(){
      const frente=f=>f.est===0&&f.lucha&&f.du?.rival?.est===0&&f.du.rival.du?.rival===f;
      const x=f=>f.px??f.x,z=f=>f.pz??f.z;
      const valida=tomaChoque&&frente(tomaChoque.f)&&tomaChoque.g===tomaChoque.f.du.rival;
      if(!valida&&tomaChoque&&ofT&&Tv-tomaChoque.desde<1.6){
        OFP2.copy(OFP);OFL2.copy(OFL);return true;
      }
      if(!valida){
        let mejor=-Infinity;
        const anterior=tomaChoque;
        tomaChoque=null;
        const duelos=figs.filter(f=>!f.lado&&frente(f)&&mods.cercano.enPrimera(S.man[f.m])&&mods.cercano.enPrimera(S.man[f.du.rival.m]));
        for(const f of duelos){
          const g=f.du.rival,mx=(x(f)+x(g))/2,mz=(z(f)+z(g))/2;
          const dx=x(g)-x(f),dz=z(g)-z(f),dist=Math.hypot(dx,dz);
          const picas=f.key==='falange'||g.key==='falange';
          if(dist<.9||dist>(picas?8:3.9))continue;
          for(const s of [-1,1]){
            const tx=(s*dz-dx*.29)/dist,tz=(-s*dx-dz*.29)/dist;
            let puntos=(sel.includes(f.m)?5:0)+(f.m===oficial?1:0)-Math.abs(dist-(picas?5.9:2));
            if(anterior)puntos+=3*(anterior.tx*tx+anterior.tz*tz);
            if(!picas)puntos+=cfg.cuerpo?16:2;
            for(const h of figs){
              if(h===f||h===g||h.est!==0)continue;
              const a=x(h)-mx,b=z(h)-mz;
              if(a*a+b*b>42)continue;
              const d=a*tx+b*tz, l=Math.abs(b*tx-a*tz);
              if(d>.32&&d<5.7&&l<1.6)puntos-=8*(1.6-l);
              if(d<0)puntos+=.11;
            }
            if(puntos>mejor){mejor=puntos;tomaChoque={f,g,tx,tz,desde:Tv};}
          }
        }
        if(!tomaChoque){
          if(ofT&&Tv-ultimoChoque<1.6){OFP2.copy(OFP);OFL2.copy(OFL);return true;}
          return false;
        }
        if(!anterior||anterior.f.m!==tomaChoque.f.m||anterior.tx*tomaChoque.tx+anterior.tz*tomaChoque.tz<0)ofT=0;
      }
      const {f,g,tx,tz}=tomaChoque;
      ultimoChoque=Tv;
      const mx=(x(f)+x(g))/2,mz=(z(f)+z(g))/2,dist=Math.hypot(x(f)-x(g),z(f)-z(g));
      const r=Math.max(vertical?6.6:4.65,(dist+1.85)/(.7*camara.aspect))*zoomChoque;
      OFP2.set(mx+tx*r,1.8+.06*r,mz+tz*r);OFL2.set(mx,1.2,mz);
      return true;
    }
    function camOficial() {
      const u = S.man[oficial], m = u && mans[oficial];
      if (!u || !m || u.estado === 'fuera' || u.n <= 0 || !m.vivos.length) { subirColina(); return; }
      const al = Math.max(0, Math.min(1, acum / PASO)), p0 = previo[u.id] || u, cx = p0.x + (u.x - p0.x) * al, cz = -(p0.y + (u.y - p0.y) * al), yaw = yawDe(mezclaAng(p0.a, u.a, al));
      const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = fz, rz = -fx, Df = Sim.fondo(u) || 6;
      let o = null, mejor = -1e9; for (const f of m.vivos) { const del = (f.x - cx) * fx + (f.z - cz) * fz - Math.abs((f.x - cx) * rx + (f.z - cz) * rz) * 0.6; if (del > mejor) { mejor = del; o = f; } }   /* el de delante y al centro */
      const ox = o ? o.x + (o.ox || 0) : cx + fx * Df / 2, oz = o ? o.z + (o.oz || 0) : cz + fz * Df / 2, T = TALLA;
      OFP2.set(ox - fx * 3.4 * T + rx * 0.9 * T, 3.2 * T, oz - fz * 4.2 * T + rz * 0.9 * T); OFL2.set(ox + fx * 20, 1.1 * T, oz + fz * 20);
      if(seguirChoque)camChoque();
      const ahora = performance.now(), k = ofT ? 1 - Math.exp(-Math.min((ahora - ofT) / 1000,.12) * (seguirChoque?7:4)) : 1; ofT = ahora;
      OFP.lerp(OFP2, k); OFL.lerp(OFL2, k); if (k === 1) { OFP.copy(OFP2); OFL.copy(OFL2); }
      camara.position.copy(OFP); camara.position.y*=cotaOficial; sacudir(); camara.lookAt(OFL); camara.updateMatrixWorld();
    }
    function pinta(dt) { nCuadros++; if (oficial != null) { tickOficial(); camOficial(); } else if (cine) cine.tick(); pintarSuelo(); pintarFiguras(); pintarEstandartes(); if (entorno) entorno.tick(dt || 0, S, Sim, camara, alto * dpr); if (TALLER.off.size || TALLER.usado) { TALLER.usado = true; aplicaTaller(); } renderer.render(escena, camara); pintarBarras(); }
    /* BT2: resolución que se adapta. En un PC flojo la tarjeta no da para pintar el choque de cerca a pantalla entera (medido: 21
       cuadros a resolución llena, 38 a la mitad). Si va por debajo de ~30 cuadros, se pinta a menos píxeles (hasta el 55 %) y la
       página lo estira; si sobra, se vuelve a subir. Lo que se juega no cambia: solo la nitidez */
    const DPR0 = dpr; let escRes = 1, resT = 0, resN = 0, resS = 0;
    /* BT3 · el Taller (F2, js/taller-batalla.js): medir, apagar partes del paisaje, fijar la nitidez y el detalle de los soldados */
    const TALLER = { calc: 0, cuadro: 16, off: new Set(), fija: null };
    function aplicaTaller() {
      for (const o of escena.children) {
        const k = o.userData && o.userData.taller; if (!k) continue;
        if (TALLER.off.has(k)) { if (o.visible) { o.visible = false; o.userData.tallerApago = true; } }
        else if (o.userData.tallerApago) { o.visible = true; o.userData.tallerApago = false; }
      }
    }
    function nitidez(v) {   /* null: la automática; si no, la fracción fija */
      TALLER.fija = v == null ? null : Math.max(0.4, Math.min(1, v));
      if (TALLER.fija != null) { escRes = TALLER.fija; dpr = DPR0 * escRes; renderer.setPixelRatio(dpr); }
      return escRes;
    }
    const DETALLE = { alto: [40, 150], medio: [20, 80], bajo: [8, 30] };
    function resolucion(real) {
      if (TALLER.fija != null) return;
      if (!(real > 0) || real > 0.25) return;   /* pestaña escondida o un tirón suelto: no cuenta */
      resS += real; resN++; resT += real; if (resT < 1.5) return;
      const media = resS / resN; resT = resS = resN = 0; let nueva = escRes;
      if (media > 1 / 30 && escRes > 0.71) nueva = Math.max(0.7,   /* BT7: antes bajaba al 55 % y el campo se veía borroso */ escRes - (media > 1 / 18 ? 0.2 : 0.1));
      else if (media < 1 / 50 && escRes < 1) nueva = Math.min(1, escRes + 0.1);
      if (nueva !== escRes) { escRes = nueva; dpr = DPR0 * escRes; renderer.setPixelRatio(dpr); }
    }
    let raf = 0, antes = 0, tHud = 0;
    function cuadro(ahora) {
      if (cerrado) return; raf = requestAnimationFrame(cuadro);
      const real = Math.max(0, (ahora - antes) / 1000 || 0); antes = ahora;
      if (!lista) return;
      const tA = performance.now();
      resolucion(real);
      if (banda && !S.pausa && S.fase !== 'fin') banda.tic(Math.min(0.1, real) * vel, () => root.Banda.resumenSim(S), () => S.man.some(u => u.lado === 0 && u.estado === 'duda'));
      ambiente(Math.min(0.1, real) * vel);   /* SON4-5: música y fragor siguen también a pie */
      if (apie) return;   /* LP7: a pie pinta la capa; aquí no se dibuja (un solo lienzo trabajando) */
      avanza(real); pinta(S.pausa || S.fase === 'fin' ? 0 : Math.min(0.1, real) * vel); avisos(); preguntas(real);
      if (ahora - tHud > 250) { tHud = ahora; pintarHud(); }
      if (real > 0 && real < 0.5) { TALLER.calc += (performance.now() - tA - TALLER.calc) * 0.08; TALLER.cuadro += (real * 1000 - TALLER.cuadro) * 0.08; }   /* BT3: lo que mide el Taller */
    }

    function soltarSoldados() { for (const s of soldados.values()) { try { SOLD.soltarSoldado(s); } catch (e) { /* ya suelto */ } } soldados.clear(); }
    async function arrancar() {
      try {
        const tipos = new Set(['hastati']); for (const u of S.man) tipos.add(u.tropa);
        const quiero = new Set(); for (const u of S.man) if (NUEVO[u.tropa]) quiero.add(u.tropa + u.lado);
        const nuevos = !quiero.size ? null : import('./gfx/soldado.js').then(Mod => { SOLD = Mod; return Promise.all([...quiero].map(id => { const lado = +id.slice(-1), [nom, pueblo = nom] = NUEVO[id.slice(0, -1)].split(':'), propio = Mod.ROMANOS.has(pueblo) === (lado === 0), pal = Mod.PUEBLOS[pueblo];
          return Mod.cargarSoldado(nom, propio ? pal || null : Mod.gama(COLOR[lado], pal), { equipo: true }).then(s => { if (s) soldados.set(id, s); }); })); }).catch(() => { /* sin soldado nuevo: 0 A.D. */ });
        await Promise.all([preload([...tipos]), Gr.loadGroundTextures().then(() => St.preloadStatic(['cipres', 'olivo', 'pino'])), nuevos, import('./gfx/sonido.js').catch(() => null)]);   /* SON4: el banco de sonido (global Sonido) para la música y las voces */
        if (cerrado) { soltarSoldados(); return; }
        if (!getUnit('hastati') && !soldados.size) throw new Error('No se han podido cargar los soldados');
        entorno = await C.montarEntorno({ THREE, escena, Gr, St, UNIT_SCALE, campo: cfg.campo, renderer, S });
        const [CI, ES] = await Promise.all([import('./gfx/cine-mando.js').catch(() => null), import('./gfx/estandartes.js').catch(() => null)]);   /* CG8a: cámara de cine y estandartes */
        if (cerrado) { entorno.soltar(); soltarSoldados(); return; }
        preparar(); camaraInicial(); colocar(0, true);
        /* BT1: los sombreadores del campo, la luz y las figuras se compilan con el velo de carga aún puesto; si no, al retomar una batalla
           guardada el primer cuadro tardaba segundos y el campo se veía negro (pase del vigía, de JG2) */
        try { if (renderer.compileAsync) await renderer.compileAsync(escena, camara); } catch (e) { /* sin compilar antes: el primer cuadro tarda más */ }
        if (cerrado) { entorno.soltar(); soltarSoldados(); return; }
        if (ES) estandartes = crearEst(ES);
        if (CI) { cine = CI.crearCine({ THREE, camara, cam, ponCamara, S, quieta: CON_RATON && !/[?&]cine=1/.test(location.search) }); cine.apertura(); }
        if (FIS) FF = FIS.crearFisicaFiguras({ escala: altoN * TALLA / 1.78 });   /* FI4: radios y escudos a la medida de la figura (TALLA) */
        /* BT1: el primer cuadro (subir texturas y ejemplares del campo y las figuras) se pinta con el velo de carga aún puesto, y se
           espera a que llegue a pantalla: si no, al retomar una batalla guardada el campo se veía negro unos segundos (pase de JG2) */
        try {   /* BT4: el retrato de cada tropa tuya y el de tu general */
          const RM = await import('./gfx/retratos-mando.js');
          for (const [id, N] of soldados) if (id.endsWith('0')) try { RETRATO[id.slice(0, -1)] = RM.retratoTropa(renderer, SOLD, N); } catch (e) { console.warn('[BT4] retrato', id, e); }
          RETRATO.general = await RM.retratoGeneral(renderer).catch(e => { console.warn('[BT4] general', e); return null; });
          for(const u of S.man)if(!u.lado&&!RETRATO[u.tropa]&&getUnit(u.tropa))RETRATO[u.tropa]=U.realPortrait(u.tropa,COLOR[0]);
        } catch (e) { console.warn('[BT4] sin retratos', e); }
        if (cerrado) return;
        try { pinta(0); } catch (e) { /* el bucle lo volverá a intentar */ }
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        if (cerrado) return;   /* cerrarTodo ya lo ha soltado */
        lista = true; if (banda) banda.inicia(); $('carga').hidden = true; pausa(S.pausa); pintarHud(true);
        if (S.fase === 'fin') finYa();
        else if(cfg.choque&&S.escenario==='heraclea'&&S.t===0){
          // Reproducir la marcha con el mismo reloj y las mismas bajas que al
          // jugarla. Desde el encuentro, el jugador vuelve a tener el mando.
          const choque=()=>S.man.some(u=>!u.lado&&mods.cercano.enPrimera(u)&&
            S.cont?.[u.id]?.some(c=>mods.cercano.enPrimera(S.man[c.id])&&
              (!cfg.cuerpo||(u.tropa!=='falange'&&S.man[c.id].tropa!=='falange'))));
          while(S.t<125&&S.fase!=='fin'&&!choque())pasoSim();
          previo=S.man.map(u=>({x:u.x,y:u.y,a:u.a}));
          nReg=S.reg.length;chocaron=true;
          $('vel').querySelector('[data-v="0.5"]').click();
          colocar(0,true);primeraFila();
        }
        else if ((cfg.desplegar||S.enDespliegue) && S.t === 0) empiezaDesp();
        else if (DU && !S.arenga && S.t === 0) arengar();
        else { cinta.push({ t: CON_RATON ? 'Elige con el izquierdo y manda con el derecho' : 'Toca un manípulo tuyo y arrástralo para moverlo', tono: '', hasta: performance.now() + 7000 }); }
      } catch (e) { console.error(e); $('carga-p').textContent = 'No se ha podido cargar la batalla.'; $('carga-s').hidden = false; }
    }

    function cerrarTodo() {
      cerrado = true; cancelAnimationFrame(raf); clearTimeout(tFin); if (DU) DU.cerrar(); if (banda) banda.quita(); if (root.Sonido && root.Sonido.callaFondos) root.Sonido.callaFondos();   /* SON5: cállalo todo (fragor, música) */   /* window.__mn se queda con cerrado = true para las pruebas */
      for (const f of salidas) f();
      for (const m of mallas.values()) { try { if (m.nv) for (const t of m.nv) { escena.remove(t.malla); t.dispose(); } else { escena.remove(m.malla); m.malla.geometry.dispose(); } } catch (e) { /* ya liberada */ } }
      soltarSoldados(); if (entorno) entorno.soltar(); if (estandartes) estandartes.soltar();
      try { renderer.dispose(); renderer.forceContextLoss(); } catch (e) { /* nada que liberar */ }
    }
    function terminar() { const r = Sim.resumen(S); cerrarTodo(); alTerminar(r); }
    requestAnimationFrame(t => { antes = t; raf = requestAnimationFrame(cuadro); }); arrancar();

    /* ganchos para las pruebas y las capturas (a pocos fotogramas por segundo todo funciona igual) */
    const gancho = window.__mn = { figuras: () => figs, alMorir: cb => { alMorir = cb; },
      get lista() { return lista; }, get cerrado() { return cerrado; }, get S() { return S; }, Sim,
      estado: () => ({ nitidez: escRes, t: S.t, fin: S.fase === 'fin', res: S.resultado, sel: sel.slice(), pausa: S.pausa, vel, cam: Object.assign({}, cam), tri: renderer.info.render.triangles, llamadas: renderer.info.render.calls,
        figuras: figs.filter(f => f.est === 0).length, caidas: figs.filter(f => f.est === 1).length, niveles: [0, 1, 2, 3].map(k => figs.filter(f => f.est !== 2 && f.nv === k).length) }),
      duelos: () => { const c = {}; let par = null; for (const f of figs) { const s = LUCHA && f.est === 0 && f.lucha && f.du && f.du.rival ? f.du.st : null; if (!s) continue; c[s] = (c[s] || 0) + 1; if (!par) par = { x: (f.x + f.du.rival.x) / 2, z: (f.z + f.du.rival.z) / 2 }; } return { estados: c, par }; },   /* UNA-1: cuántos hay en cada fase del duelo y dónde está uno */
      distintivos: () => distintivos.map(d => ({ id: d.id, l: d.l, r: d.r, t: d.t, b: d.b })), amontona: v => { amontona = !!v; },   /* BT1: lo lee el juez (amontona: sin despejar, para ver que el juez lo pilla) */
      elegir: ids => { sel = (ids || []).filter(i => S.man[i] && S.man[i].lado === 0); verFormas = false; pintarHud(true); return sel.slice(); },
      ordenar: o => ordenar(o),
      pausa: v => pausa(v),
      despliegue: () => desp, plantilla: k => plantilla(k), alCombate: () => alCombate(),   /* CG5a: para las pruebas */
      girar: (ids, grados) => { sel = (ids || []).filter(i => S.man[i] && S.man[i].lado === 0); giraDesp(fotoSel(), grados * Math.PI / 180); return sel.map(i => Math.round(S.man[i].a * 180 / Math.PI)); },
      colocar: (ids, dx, dy) => { sel = (ids || []).filter(i => S.man[i] && S.man[i].lado === 0); colocaDesp(dx, dy); return sel.map(i => ({ x: S.man[i].x, y: S.man[i].y })); },
      guarda: () => guarda(),   /* CG4b: guarda ya (pruebas del guardado a mitad) */
      salta: seg => { const hasta = S.t + seg; while (S.t < hasta - 1e-9 && S.fase !== 'fin' && !S.pausa) pasoSim(); acum = 0; previo = S.man.map(u => ({ x: u.x, y: u.y, a: u.a })); colocar(0, true); avisos(); pintarHud(true); if (S.fase === 'fin') finYa(); return S.t; },
      cuadro: dt => { if (apie) { const b = dentro(); if (b && b.C) for (let k = 0; k < Math.round((dt || 0) / 0.05); k++) b.C.paso(0.05); return; } avanza(dt || 0); pinta(S.pausa ? 0 : Math.min(0.1, dt || 0) * vel); avisos(); pintarHud(); },
      camara: o => { if (cine) cine.libre(); if (o) Object.assign(cam, o); else camaraInicial(); ponCamara(); return Object.assign({}, cam); },
      /* para pruebas del dedo: el punto de pantalla (px CSS) de un manípulo */
      pantalla: id => { const u = S.man[id]; V3.set(u.x, 0, -u.y).project(camara); return { x: (V3.x + 1) / 2 * ancho, y: (1 - V3.y) / 2 * alto }; },
      terminar, ver: () => verFormas,
      escena: () => escena, render: () => renderer,
      figs: () => figs, reloj: () => Tv, golpes: () => LUCHA && LUCHA.cuenta ? Object.assign({}, LUCHA.cuenta) : null,   /* la lucha en pareja: para el examen (gobierno/graba-lucha.mjs) */
      taller: { medida: () => ({ fps: Math.round(1000 / Math.max(1, TALLER.cuadro)), calc: TALLER.calc, cuadro: TALLER.cuadro, nitidez: escRes, auto: TALLER.fija == null, tri: renderer.info.render.triangles, llamadas: renderer.info.render.calls, figuras: figs.filter(f => f.est === 0).length, cerca: figs.filter(f => f.est !== 2 && f.nv < 2).length }), off: TALLER.off, nitidez, detalle: k => { const d = DETALLE[k]; if (d) { TOPE_N[0] = d[0]; TOPE_N[1] = d[1]; } return TOPE_N.slice(); }, pausa: v => pausa(v), lienzo: () => lienzo, cuadroYa: () => pinta(0) },   /* BT3: el Taller   /* BT2: para medir qué pesa en la tarjeta gráfica (pruebas) */
      /* UNA-3: tocar en un punto de pantalla (px CSS), abrir «Después…», elegir su opción, las flechas del suelo y el rótulo de moral */
      toca: (x, y) => { const r = lienzo.getBoundingClientRect(); tocar(r.left + x, r.top + y); return sel.slice(); },
      sueloEn: (x, y) => { const r = lienzo.getBoundingClientRect(); return suelo(r.left + x, r.top + y); },
      enPantalla: (x, y) => { V3.set(x, 0, -y).project(camara); return { x: (V3.x + 1) / 2 * ancho, y: (1 - V3.y) / 2 * alto }; },
      despues: c => { if (c === undefined) { abreDespues(ancho / 2, alto / 2); return !$('despues').hidden; } modoDespues = c || null; cierraDespues(); pintarHud(true); return modoDespues; },
      flechas: () => listaFl.map(f => Object.assign({}, f)),
      rotulo: id => textoMoral(S.man[id])[0],
      /* LP7: a pie. bajar(id) devuelve '' o el motivo; apie() lo de la capa; frente(p0, p1) dibuja el frente (metros, marco del bloque);
         orden(n) una de las cuatro; subir() vuelve con las bajas de ahora */
      camaraY: () => camara.position.y,
      cine: otra => { if (cine && otra) cine.apertura(otra === true ? undefined : otra); return cine ? cine.modo : null; },   /* CG8a: 'apertura', 'sigue' o 'mando'; cine(true) repite la apertura; cine(s) la deja quieta en el segundo s (capturas) */
      /* PIL3: pila en el aire o hincados ahora mismo */
      pila: () => pila ? (FF ? FF.proyectiles.length : pila.vivos.length) : 0,
      salva: (de, a) => { const u = S.man[de], t0 = u.tirando; u.tirando = a; let n = 0; for (const f of figs) if (f.m === de && f.est === 0) { tirarPila(f, escN * (f.talla || 1) * TALLA); n++; } u.tirando = t0; return n; },   /* UNA-5: pruebas: una salva de «de» sobre «a» */
      armas: () => contactos.medir(),
      primeraFila:()=>tomaChoque&&[tomaChoque.f,tomaChoque.g].map(f=>({
        id:f.idx,tropa:f.key,gesto:f.du?.st,clip:f.clA,modelo:f.nv,x:f.px,z:f.pz
      })),
      fisica: () => FF ? FF.medir() : null, fisicaCero: () => FF && FF.cero(),   /* FI4 */
      tiran: id => figs.filter(f => f.m === id && f.est === 0).map(f => movimiento(f)[0] + (f.nv < 2 ? '' : '·lejos')).join(' '),
      retratos: () => Object.assign({}, RETRATO),   /* BT4 */
      retratoPrueba: (tropa, o) => import('./gfx/retratos-mando.js').then(RM => RM.retratoTropa(renderer, SOLD, soldados.get(tropa + '0'), undefined, o)),
      tuDuelo: () => ({ fig: !!ofFig, st: ofFig && ofFig.du ? ofFig.du.st : null, cuenta: Object.assign({}, ofCuenta), sentido: Object.assign({}, ofSentido) }),   /* UNA-5; PULIR-3: sentido = golpes que se notaron */
      bajar: id => bajar(id), subir: () => subir(), oficial: id => id == null ? (subirColina(), '') : verOficial(id),
      apie: () => { if (!apie) return null; const b = dentro(), e = b && b.listo && b.estado ? b.estado() : null; return { id: apie.id, lista: !!e, plan: apie.P.plan, estado: e, r: b && b.lp7 ? b.lp7() : null }; },
      frente: (p0, p1) => { const b = dentro(); if (!b || !b.dibuja) return 'No estás a pie'; b.dibuja(p0, p1); return ''; },
      orden: n => { const b = dentro(); return b && b.orden ? b.orden(n) : false; },
      capa: () => apie ? apie.frame : null,
      /* triángulos por pieza de la escena (para el presupuesto) */
      desglose: () => { const r = {}; escena.traverse(o => { if (!o.isMesh || !o.visible) return; const g = o.geometry, t = (g.index ? g.index.count : g.attributes.position.count) / 3, n = o.isInstancedMesh ? o.count : 1, k = o.name || (o.isInstancedMesh ? 'inst' : 'malla') + ':' + Math.round(t); r[k] = (r[k] || 0) + Math.round(t * n); }); return r; }
    };
    return { cerrarTodo };
  }

  root.UIMando = { abrir, cerrar, get abierta() { return !!activa; } };
})(typeof window !== 'undefined' ? window : globalThis);
