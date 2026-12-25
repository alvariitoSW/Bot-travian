/* AQVILA · CAMPAÑA DE ALEJANDRO — las reglas, sin pantalla (corre en Node y en el navegador: global `Alejandro`).
   Datos: js/alejandro-datos.js. Pantalla: js/ui-alejandro.js. Las batallas las juega js/simulador.js, el mismo motor de siempre.
   Estado s: { v, dif, i (escena), fase, ind {mac, comp, asia, cuerpo}, tes, ej {fal, cab, tsl, gri, lig}, m (marcas), her (heridas), dec {escena: opción}, bat {id: resultado}, fin }
   fase: 'cap' (rótulo de capítulo) → 'escena' → 'res' (qué pasó) → siguiente; en las batallas 'escena' (elegir plan) → 'lucha' → 'parte' → 'res'.
   Reglas: las cuatro cuentas van de 0 a 100 y se enseñan con palabras. El ánimo de los macedonios y de los Compañeros entra en cada batalla. Si uno de los dos
   se agota después de Persépolis, o el cuerpo llega a cero, la historia acaba antes. Números: licencia de juego. */
(function (raiz) {
  'use strict';
  const nodo = typeof module === 'object' && module.exports;
  const D = nodo ? require('./alejandro-datos.js') : raiz.AlejandroDatos;
  const sim = () => nodo ? require('./simulador.js') : raiz.Simulador;
  const CLAVE = 'aqvila_alejandro_v1', E = D.ESCENAS;
  const ref = { fal: 12000, cab: 2700, tsl: 2400, gri: 12000, lig: 8000 }, CUERPOS = { fal: 'Falange', cab: 'Compañeros y jinetes', tsl: 'Tesalios', gri: 'Hoplitas griegos', lig: 'Ligeros' };
  const TAM = { falange: 120, hoplitas: 120, peltastas: 120, jinetes: 60, tesalios: 60, general: 30 };
  const DIF = { historia: { n: 'Para vivirla', d: 'Las batallas se ganan casi siempre', atk: 1.12, mor: 10 }, general: { n: 'Como general', d: 'Un mal plan se paga', atk: 1, mor: 0 } };
  const lim = (x, a, b) => Math.max(a, Math.min(b, x));

  const PAL = {
    mac: [[15, 'A un paso de irse'], [35, 'Murmuran'], [55, 'Cansados'], [75, 'Te siguen'], [101, 'Irían al fin del mundo']],
    comp: [[15, 'Afilan los puñales'], [35, 'Callan demasiado'], [55, 'Miden las palabras'], [75, 'Contigo'], [101, 'Hermanos de copa']],
    asia: [[15, 'Te temen y te odian'], [35, 'Esperan que te vayas'], [55, 'Obedecen'], [75, 'Te aceptan como rey'], [101, 'Eres su rey']],
    cuerpo: [[15, 'En las últimas'], [35, 'Roto por dentro'], [55, 'Lleno de cicatrices'], [75, 'Resiste'], [101, 'De hierro']]
  };
  const NOM = { mac: 'Los macedonios', comp: 'Los Compañeros', asia: 'Los pueblos de Asia', cuerpo: 'Tu cuerpo' };
  const palabra = (k, v) => PAL[k].find(p => v < p[0])[1];

  function nueva(dif) {
    return { v: 1, dif: DIF[dif] ? dif : 'general', i: 0, fase: 'cap', ind: { mac: 55, comp: 52, asia: 18, cuerpo: 88 }, tes: 0, ej: Object.assign({}, ref), m: {}, her: [], dec: {}, bat: {}, res: null, fin: null };
  }
  const escena = s => E[s.i] || null;
  const dato = (x, s) => typeof x === 'function' ? x(s) : x;
  const opciones = (s, e) => (e || escena(s)).o ? (e || escena(s)).o.map((o, n) => ({ n, t: o.t, d: dato(o.d, s), h: o.h || 0, vale: !o.si || o.si(s) })).filter(o => o.vale) : [];

  /* ---- efectos: devuelve la lista de lo que ha cambiado, en palabras ---- */
  function aplica(s, ef) {
    const cam = [];
    for (const k in ef || {}) {
      const v = ef[k]; if (!v) continue;
      if (k in s.ind) { const a = s.ind[k], b = lim(a + (v > 0 && a > 70 ? Math.ceil(v * (110 - a) / 40) : v), 0, 100); s.ind[k] = b; cam.push({ k, n: NOM[k], v: b - a, p: palabra(k, b), igual: palabra(k, b) === palabra(k, a) ? 1 : 0 }); }
      else if (k === 'tes') { s.tes += v; cam.push({ k, n: 'Tesoro', v }); }
      else if (k in s.ej) { const a = s.ej[k]; s.ej[k] = Math.max(0, a + v); cam.push({ k, n: CUERPOS[k], v: s.ej[k] - a, h: 1 }); }
    }
    if (s.tes < 0) { s.tes = 0; s.ind.mac = lim(s.ind.mac - 6, 0, 100); cam.push({ k: 'paga', n: 'No alcanza para la paga', v: -6 }); }
    return cam;
  }
  const hiere = (s, her) => { if (her && !s.her.some(x => x.t === her.t)) s.her.push(Object.assign({}, her)); };

  /* al entrar en una escena: el rótulo de capítulo, los refuerzos y lo que se fija */
  function entra(s) {
    while (E[s.i] && E[s.i].si && !E[s.i].si(s)) s.i++;
    const e = escena(s); if (!e) { s.fase = 'fin'; return s; }
    s.res = null; s.llegan = null;
    if (e.pon && e.pon.tes != null && !s.dec[e.id]) s.tes = e.pon.tes + (s.tes > 300 ? 40 : 0);
    if (e.llegan && !(s.lleg || (s.lleg = {}))[e.id]) { s.lleg[e.id] = 1; const q = Object.assign({}, e.llegan), tx = q.tx; delete q.tx; aplica(s, q); s.llegan = tx; }
    const ant = E[s.i - 1]; s.fase = !ant || ant.c !== e.c ? 'cap' : 'escena'; return s;
  }
  function empieza(s) { if (s.fase === 'cap') s.fase = 'escena'; return s; }

  function elige(s, n) {
    const e = escena(s), o = e && e.o && e.o[n]; if (!o || s.fase !== 'escena' || (o.si && !o.si(s))) return null;
    const cam = aplica(s, o.e); Object.assign(s.m, o.m || {}); s.dec[e.id] = n;
    if (e.her && (!e.herSi || s.m[e.herSi])) hiere(s, e.her);
    s.res = { r: dato(o.r, s), cam, h: o.h || 0 }; s.fase = 'res'; if (o.fin) s.fin = o.fin; else mira(s);
    return s.res;
  }
  /* escena sin decisión (la primera y la última) o batalla ya contada */
  function sigue(s) {
    const e = escena(s); if (s.fin) { s.fase = 'fin'; return s; }
    if (s.fase === 'escena' && e.o) return s;
    if (s.fase === 'escena' && e.b) return s;
    if (e.id === 'medio' && s.m.reposo && s.ind.cuerpo >= 65) { s.fin = 'sano'; s.fase = 'fin'; return s; }
    s.i++; if (s.i >= E.length) { s.fin = 'historia'; s.fase = 'fin'; return s; }
    return entra(s);
  }
  /* ¿se acaba antes de tiempo? */
  function mira(s) {
    const c = escena(s).c; if (c >= 8) return;
    if (s.ind.cuerpo <= 0) s.fin = 'agotado';
    else if (c >= 5 && s.ind.mac <= 6) s.fin = 'solo';
    else if (c >= 5 && s.ind.comp <= 4) s.fin = 'pajes';
  }

  /* ===== batallas ===== */
  function mias(s, id) {
    const b = D.BATALLAS[id], r = {}; if (b.fija) Object.assign(r, b.fija);
    else for (const k in b.fuerzas) { const [t, n] = b.fuerzas[k], x = n * Math.min(1.35, s.ej[k] / ref[k]), q = Math.round(x) || (s.ej[k] > 600 ? 1 : 0); if (q) r[t] = (r[t] || 0) + q * TAM[t]; }
    r.general = 30; return r;
  }
  function cfgBatalla(s, id, plan, semilla) {
    const b = D.BATALLAS[id], p = b.planes[plan] || b.planes[0], d = DIF[s.dif], yo = p.yo || {}, el = p.el || {};
    const animo = lim((s.ind.mac - 50) / 4, -10, 10), cab = lim((s.ind.comp - 50) / 600, -.07, .07), cuerpo = s.ind.cuerpo < 35 ? -.04 : 0;
    return { semilla: semilla || 1 + Math.floor(Math.random() * 1e9), campo: b.campo, pueblo: 'macedonia', col: b.col, aspecto: b.aspecto || null, desplegar: true, limite: 420, tacticas: true,
      ejercitos: [mias(s, id), Object.assign({}, b.rival)], planes: [p.al.slice(), id === 'puertas' ? ['aguantar', 'aguantar', 'aguantar'] : ['avanzar', 'avanzar', 'avanzar']],
      mods: [{ atk: (yo.atk || 1) * d.atk + cab + cuerpo, def: yo.def || 1, mor: (yo.mor || 0) + d.mor + animo }, { atk: el.atk || 1, def: el.def || 1, mor: el.mor || 0 }] };
  }
  const MIOS = { falange: 'Falangitas', jinetes: 'Compañeros', tesalios: 'Tesalios', hoplitas: 'Hoplitas aliados', peltastas: 'Agrianos y jabalineros', general: 'Compañeros reales' };
  /* crea la batalla con el motor de siempre y le pone a cada unidad su nombre */
  function crea(s, id, plan, semilla) {
    const cfg = cfgBatalla(s, id, plan, semilla), b = D.BATALLAS[id], S = sim().crear(cfg);
    for (const u of S.man) { const num = (u.nom.match(/ ([IVXL]+)$/) || [])[1] || '', n = u.lado ? (b.nom || {})[u.tropa] : (b.mio && b.mio[u.tropa]) || MIOS[u.tropa]; if (n) u.nom = u.tropa === 'general' ? n : n + (num ? ' ' + num : ''); }
    cfg.S = S; return cfg;
  }
  function resuelve(cfg) { const Z = sim(), S = cfg.S; for (let k = 0; k < 200 && !S.resultado; k++) Z.avanzar(S, 5); if (!S.resultado) Z.retirarse(S); return Z.resumen(S); }

  /* apunta el resultado: bajas, heridas y consecuencias. r = Simulador.resumen */
  function anota(s, id, plan, r) {
    const b = D.BATALLAS[id], p = b.planes[plan], S = r.estado, m = S.man.filter(u => u.lado === 0), gan = !!r.victoria, por = {};
    for (const u of m) { const q = por[u.tropa] || (por[u.tropa] = [0, 0]); q[0] += u.n0; q[1] += u.n0 - Math.max(0, u.n); }
    const tot = l => S.man.filter(u => u.lado === l).reduce((a, u) => [a[0] + u.n0, a[1] + u.n0 - Math.max(0, u.n)], [0, 0]), a = tot(0), e = tot(1), cam = [];
    const res = { gan, plan, h: p.h || 0, bajas: [Math.round(a[1]), Math.round(e[1])], ini: [a[0], e[0]], por, t: Math.round(r.t || 0), muertos: 0 };
    if (!b.fija) { const f = {}; for (const k in b.fuerzas) { const q = por[b.fuerzas[k][0]]; if (q && q[0]) { const x = Math.round(s.ej[k] * (q[1] / q[0]) * (gan ? .10 : .2)); f[k] = -x; res.muertos += x; } } cam.push(...aplica(s, f)); }
    if (p.coste) cam.push(...aplica(s, p.coste));
    const g = por.general, dano = g ? g[1] / g[0] : 0, ef = gan ? { mac: a[1] / a[0] < .25 ? 7 : 4, comp: 3 } : { mac: -9, comp: -6 }; if (dano > .9) ef.cuerpo = -3;
    cam.push(...aplica(s, ef)); if (escena(s).her && !b.fija) hiere(s, escena(s).her);
    res.dano = dano; res.cam = cam; s.bat[id] = res; s.fase = 'parte'; s.res = { cam, h: res.h }; if (gan) mira(s); return res;
  }
  /* después del parte. que: 'sigue' (ganada), 'repite' (vuelve al consejo, como si no hubiera pasado) o 'acepta' (derrota asumida) */
  function trasBatalla(s, que, antes) {
    const e = escena(s);
    if (que === 'repite' && antes) { for (const k in s) delete s[k]; Object.assign(s, JSON.parse(JSON.stringify(antes))); s.veces = (s.veces || 0) + 1; return s; }
    if (que === 'acepta' && !s.bat[e.b].gan && e.b !== 'queronea') { s.fin = 'caido'; s.fase = 'fin'; return s; }
    s.dec[e.id] = s.bat[e.b].plan; s.fase = 'res'; return s;
  }

  /* ===== el final: qué se hizo como él y qué cambió ===== */
  function fidelidad(s) {
    let si = 0, de = 0;
    for (const e of E) { const n = s.dec[e.id]; if (n == null) continue; const L = e.b ? D.BATALLAS[e.b].planes : e.o; if (!L) continue; if (L.every(x => x.h === 2)) continue; de++; if (L[n] && L[n].h) si++; }
    return { si, de };
  }
  function balance(s) {
    const m = s.m, r = [], y = (c, t) => { if (c) r.push(t); };
    y(m.tebas === 'arrasada', 'Tebas fue un campo de escombros hasta que Casandro la volvió a levantar.'); y(m.tebas === 'perdonada', 'Tebas siguió en pie. Se levantó otras dos veces.');
    y(m.parmenion === 'muerto', 'Parmenión murió leyendo una carta, sin saber de qué se le acusaba.'); y(m.parmenion === 'dolido', 'Parmenión murió en su cama. No volvió a sonreír, pero murió en su cama.');
    y(m.clito === 'muerto', 'Nadie más le dijo a Alejandro una verdad a gritos.'); y(m.clito === 'vivo' || m.clito === 'lejos', 'Clito vivió para contar, cada vez más alto, lo del Gránico.');
    y(m.quemado, 'De Persépolis quedaron las escaleras y las columnas.'); y(m.quemado == null && s.dec.incendio != null, 'Persépolis no ardió. Sus archivos, tampoco.');
    y(m.calistenes === 'vivo', 'La primera historia de Alejandro la escribió Calístenes, y no lo perdona.'); y(m.desierto, 'En Gedrosia siguen apareciendo hebillas.');
    y(m.heredero && s.fin === 'historia', 'Había un hijo en Pela, y los generales tuvieron que inventarse otra excusa.'); y(m.poro && s.fin === 'historia', 'Poro reinó hasta que un general macedonio lo mandó asesinar. Alejandro ya no estaba.'); y(m.cuerpoEgipto, 'Está enterrado en Alejandría. O lo estuvo.');
    if (s.fin === 'historia') { y(s.ind.asia >= 70, 'En Persia se afeitaron la cabeza de luto, como por uno de los suyos.'); y(s.ind.asia < 30, 'En Persia nadie cerró la tienda el día que se supo.'); }
    return r;
  }

  const guarda = s => { try { raiz.localStorage.setItem(CLAVE, JSON.stringify(s)); return true; } catch (e) { return false; } };
  const carga = () => { try { const s = JSON.parse(raiz.localStorage.getItem(CLAVE)); return s && s.v === 1 && s.ind && s.ej && E[s.i] ? s : null; } catch (e) { return null; } };
  const borra = () => { try { raiz.localStorage.removeItem(CLAVE); } catch (e) { /* sin almacén */ } };

  const A = { D, DIF, CUERPOS, NOM, nueva, escena, opciones, entra, empieza, elige, sigue, palabra, mias, cfgBatalla, crea, resuelve, anota, trasBatalla, fidelidad, balance, guarda, carga, borra, dato, CLAVE };
  if (nodo) module.exports = A; else raiz.Alejandro = A;
})(typeof self !== 'undefined' ? self : this);
