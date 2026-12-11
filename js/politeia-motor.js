/* AQVILA — PN1 Politeia, motor nuevo: tiempo, vida, sucesión y crisis. Lógica pura (corre en Node), sin pantalla.
   Estado M: solo datos JSON (se guarda con JSON.stringify en cualquier momento). Azar con semilla en M.rng (mulberry32). Ver gobierno/specs/PL10-PN1.md.
   Provisional: rentas, costes y efectos viven en politeia-motor-datos.js; aquí solo las probabilidades de salud (según la especificación)
   y que el puerto solo cierra en invierno. */
(function (root) {
  'use strict';
  const D = (typeof module !== 'undefined' && module.exports) ? require('./politeia-motor-datos.js') : root.POLITEIA_MOTOR_DATOS;
  const BANDOS = ['llanura', 'costa', 'montana'];
  const P561 = D.CALENDARIO.findIndex(c => c.anio === -561); // PN12 (CA47): estación de la guardia de Pisístrato
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function az(M) { M.rng = (M.rng + 0x6D2B79F5) | 0; let t = M.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const ent = (M, n) => Math.floor(az(M) * n);
  const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const nota = (M, tipo, texto, quien) => M.cronica.push({ anio: M.anio, estacion: M.estacion, tipo, texto, quien: quien || null });
  // Aviso de una derrota: línea de crónica y, la primera vez, el paso en M.avisos.
  function avisar(M, id, texto, quien) { if (M.avisos[id] == null) M.avisos[id] = M.paso; nota(M, 'aviso', texto, quien); }
  const pers = (M, id) => M.personas.find(p => p.id === id);
  const vive = (M, p) => p.murio == null && p.nacio <= M.anio;
  const edadDe = (M, p) => (p.murio != null ? p.murio : M.anio) - p.nacio;
  function edad(M, id) { const p = pers(M, id); return p ? edadDe(M, p) : 0; }
  const casaViva = M => M.personas.filter(p => p.casa === M.casa && vive(M, p));

  function nueva(o) {
    o = o || {};
    const M = { v: 2, rng: (o.semilla == null ? 1 : o.semilla) | 0, epoca: 'atenas-594-479', paso: 0, anio: D.CALENDARIO[0].anio, estacion: D.CALENDARIO[0].estacion, ratos: 4,
      ciudad: { grano: 50, plata: 40, concordia: 60, piedad: 50, naves: 20 }, bandos: {}, personas: [], gobernante: 'solon', casa: 'codro', crisis: [], hilos: [], cronica: [], fin: null, foto: null,
      cuenta: { llamadas: 0, estaciones: 0, muertesGob: 0, retiros: 0, sucesiones: 0, repeticiones: 0, susto: false, derrotas: {} }, sig: 1, bajo: { llanura: 0, costa: 0, montana: 0 }, negativos: 0, aviso: false,
      leyes: {}, obras: [], rutas: [], colonias: [], islas: [], prestamos: 0, descuido: 0, nuevas: 0, juicio: null, ostraka: null, naufragio: null, d10: false,
      linaje: [{ id: 'solon', nombre: 'Solón', casa: 'codro', desde: D.CALENDARIO[0].anio, hasta: null, como: 'inicio' }],
      logros: { salamina: false, retiroSabio: false, crisisVencidas: 0, nivel3Vencidas: 0 }, avisos: {}, libro: [], libroPrev: [], mundo: Object.assign({}, D.MUNDO.inicio), dilemas: {}, votacion: null };
    az(M); az(M);
    M.personas = D.PERSONAS.map(p => Object.assign({}, p, { murio: null, enfermo: false, preparado: 0, hechos: [], apariciones: 0 }));
    for (const b of BANDOS) M.bandos[b] = { apoyo: 50, jefe: null };
    M.bandos.costa.jefe = 'megacles'; M.bandos.llanura.jefe = 'licurgo';
    M.hilos = D.HILOS.map(h => ({ id: h.id, paso: 0, espera: 0 }));
    entrar(M);
    return M;
  }

  // Llegada a una estación: crisis del calendario, crónica, hilos y foto.
  function entrar(M) {
    const c = D.CALENDARIO[M.paso];
    M.anio = c.anio; M.estacion = c.estacion; M.ratos = 4;
    nuevaEstacionMundo(M);
    nota(M, 'epoca', c.linea);
    if (c.antes) { const o = c.antes[ent(M, c.antes.length)]; if (o) poner(M, o.tipo, o.nivel); }
    if (c.crisis) { const o = Array.isArray(c.crisis) ? c.crisis[ent(M, c.crisis.length)] : c.crisis; poner(M, o.tipo, o.nivel, M.paso > 0 ? D.TEXTOS.causa[o.tipo] : null); }
    // CA11: como mucho D.EXTRA.max crisis nuevas entre el cierre y la llegada (M.nuevas se pone a 0 al cerrar).
    for (let k = 0; k < D.EXTRA.n; k++) if ((M.nuevas || 0) < D.EXTRA.max && M.paso > 0 && M.paso < D.CALENDARIO.length - 1 && az(M) < D.EXTRA.prob) poner(M, D.EXTRA.tipos[ent(M, D.EXTRA.tipos.length)], 1 + (az(M) < D.EXTRA.alto ? 1 : 0), true);
    // PN11: partidas viejas reciben los hilos nuevos, saltando las etapas que ya pasaron.
    for (const d of D.HILOS) if (!M.hilos.some(h => h.id === d.id)) { const i = d.etapas.findIndex(e => e.paso >= M.paso); M.hilos.push({ id: d.id, paso: i < 0 ? d.etapas.length : i, espera: 0 }); }
    for (const h of M.hilos) {
      const def = D.HILOS.find(x => x.id === h.id), et0 = def && def.etapas[h.paso];
      if (!et0 || M.paso < et0.paso) continue;
      // PN11 (CA20): etapa con variantes según el mundo (Timón libre, rescatado o perdido; el remero según Salamina).
      const vr = et0.segun ? D.VARIANTE[et0.segun](M) : null, et = vr ? et0.variantes[vr] : et0;
      const p = pers(M, def.persona), v = p && vive(M, p), texto = v || !p ? et.texto : (et.siMuerto || et.texto);
      nota(M, 'hilo', texto, def.persona);
      if (p) p.apariciones++;
      (h.cron = h.cron || []).push(et.cronista || null);
      if (et0.segun === 'timon') h.vuelta = { paso: M.paso, estado: vr, frase: texto };
      h.paso++; h.espera = 0;
    }
    for (const d of secuelasAbiertas(M)) if (M.paso === d.pasos[0] || !(M.secuelasVistas || []).includes(d.id)) { (M.secuelasVistas = M.secuelasVistas || []).includes(d.id) || M.secuelasVistas.push(d.id); nota(M, 'dilema', d.nombre + '. ' + d.viene); }   // PS1: la crónica te recuerda de dónde viene
    M.foto = null; M.foto = JSON.stringify(M);
  }

  // PN10: marcas de mundo (las lee la ciudad 3D) y dilemas resueltos. Partidas viejas: se crean al vuelo.
  function W(M) { if (!M.mundo) { M.mundo = Object.assign({}, D.MUNDO.inicio); if (M.leyes && (M.leyes.seisactia || M.leyes.reparto)) M.mundo.horoi = 'arrancados'; } return M.mundo; }
  const DL = M => M.dilemas || (M.dilemas = {});
  /* PS1 (propuesta 3): secuelas. Una secuela sale en sus pasos si elegiste lo que la despierta (si.dilema + si.salidas, o si.ley) y aún no la has decidido. */
  const secuela = id => (D.SECUELAS || []).find(x => x.id === id);
  function despierta(M, d) { const q = d.si || {}; if (q.ley) return q.ley.some(l => M.leyes && M.leyes[l] === 'en_pie'); return !!q.dilema && (q.salidas || []).includes(DL(M)[q.dilema]); }
  const secuelasAbiertas = M => (D.SECUELAS || []).filter(d => !DL(M)[d.id] && M.paso >= d.pasos[0] && M.paso <= d.pasos[1] && despierta(M, d));
  function nuevaEstacionMundo(M) {
    const w = W(M);
    for (const k of D.MUNDO.estacion) if (w[k]) w[k] = false;
    for (const k of D.MUNDO.cuenta) if (w[k] > 0) w[k]--;
    if (w.salamina === 'de_nadie' && !(w.embajadores > 0)) { w.salamina = 'ateniense'; w.banderaAtenas = true; nota(M, 'dilema', 'Esparta arbitra: Salamina queda para Atenas.'); }
  }
  // PN10 (CA15): votación por grupos. Cada bando pone sus votantes en el corro; cada uno vota según el apoyo del bando,
  // lo que la ley le da o le quita, el argumento de quien propone y un poco de azar (de la semilla).
  function tendencia(M, l, b, arg) {
    const V = D.VOTO, post = clamp(((l.ef && l.ef.bandos) || {})[b] * V.postura || 0, -V.topePostura, V.topePostura);
    const ar = arg === 'dioses' ? V.arg.dioses.todos + (M.ciudad.piedad - 50) * V.arg.dioses.piedad : ((V.arg[arg] || {})[b] || 0);
    return V.base + (M.bandos[b].apoyo - 50) * V.apoyo + post + ar + rasgoVoto(M, b);
  }
  const prob = t => 1 / (1 + Math.exp(-t / D.VOTO.escala));
  // El argumento que más manos promete (sin azar). Empate: los pobres.
  function mejorArg(M, l) {
    let mejor = 'pobres', m = -1;
    for (const a of D.ARGUMENTOS) { const e = BANDOS.reduce((n, b) => n + D.VOTO.corro[b] * prob(tendencia(M, l, b, a.id)), 0); if (e > m + 1e-9) { m = e; mejor = a.id; } }
    return mejor;
  }
  function votar(M, l, arg) {
    const V = D.VOTO, A = V.arg[arg] ? arg : mejorArg(M, l), grupos = [];
    for (const b of ['montana', 'llanura', 'costa']) {
      const p = prob(tendencia(M, l, b, A) + (az(M) - 0.5) * V.ruido); let si = 0;
      for (let i = 0; i < V.corro[b]; i++) if (az(M) < p) si++;
      grupos.push({ bando: b, si, no: V.corro[b] - si });
    }
    const si = grupos.reduce((n, g) => n + g.si, 0), no = grupos.reduce((n, g) => n + g.no, 0);
    const oradores = (D.ORADORES[l.dilema] || []).map(o => ({ id: o.id, nombre: o.nombre, bando: o.bando, postura: o.postura, frase: o.frase, etiqueta: o.etiqueta, fuente: o.fuente }));
    return { ley: l.id, arg: A, sale: si > no, si, no, grupos, oradores, paso: M.paso, etiqueta: V.etiqueta, fuente: V.fuente };
  }
  // PN10 (CA14): decidir una salida de los dilemas 2–8 (las del 1 y la (b) del 8 son leyes y se votan).
  function decidir(M, id) {
    const [did, sid] = id.slice(4).split('_'), d = D.DILEMAS.find(x => x.id === did) || secuela(did), s = d.salidas.find(x => x.id === sid), w = W(M);
    DL(M)[d.id] = s.id; aplica(M, s.ef || {});
    const mal = s.riesgo > 0 && az(M) < s.riesgo;
    Object.assign(w, mal && s.mundoMal ? s.mundoMal : s.mundo);
    if (mal && d.id === 'salamina') M.ciudad.naves = Math.max(0, M.ciudad.naves - 10);
    if (s.calma) { const c = M.crisis.find(y => y.tipo === s.calma); if (c) { c.atend = true; bajaCrisis(M, c); } }
    if (s.curaPeste) { const c = M.crisis.find(y => y.tipo === 'peste'); if (c) { c.atend = true; bajaCrisis(M, c); } }
    if (s.peste) { poner(M, 'peste', s.peste, D.TEXTOS.causaPeste); avisar(M, 'd9', D.TEXTOS.aviso3.peste); }
    if (s.avisoD2) avisar(M, 'd2', 'Llanura y Costa conspiran contra el tirano: se habla de matarte.');
    if (s.golpe) avisar(M, 'd3', D.TEXTOS.aviso3.revuelta);
    if (s.revuelta) poner(M, 'revuelta', s.revuelta, true);
    if (mal && s.revueltaMal) poner(M, 'revuelta', s.revueltaMal, true);
    nota(M, 'dilema', d.nombre + ': ' + s.accion.split(' (')[0].replace(/^[^:]*: /, '') + (mal ? '. Sale mal.' : '.'));
  }

  // Nace o sube una crisis. `causa`: texto que la crónica cuenta (true = el de D.TEXTOS.causa); se apunta solo si nace o sube (CA10).
  function poner(M, tipo, nivel, causa) {
    let c = M.crisis.find(x => x.tipo === tipo), cambia = false;
    if (c) { if (nivel > c.nivel) { c.nivel = nivel; c.desde = M.paso; c.atend = false; cambia = true; } } else { c = { tipo, nivel, max: nivel, aviso: false, desde: M.paso, atend: false }; M.crisis.push(c); M.nuevas = (M.nuevas || 0) + 1; cambia = true; }
    if (cambia && causa) M.cronica.push({ anio: M.anio, estacion: M.estacion, tipo: 'causa', texto: causa === true ? D.TEXTOS.causa[tipo] : causa, quien: null, crisis: tipo });
    c.max = Math.max(c.max || 0, c.nivel);
    if (c.nivel >= 3 && !c.aviso) { c.aviso = true; avisarCrisis(M, tipo); }
  }
  function avisarCrisis(M, tipo) { const t = D.TEXTOS.aviso3[tipo]; avisar(M, D.CRISIS[tipo].derrota, t); if (tipo === 'revuelta') M.avisos.d4 = M.avisos.d4 == null ? M.paso : M.avisos.d4; }

  function crear(M, o) {
    const p = Object.assign({ id: 'p' + (M.sig++), real: false, etiqueta: 'licencia de juego', fuente: 'Invención del juego (nombre inventado)', muerteHist: null, murio: null, enfermo: false, preparado: 0, hechos: [], apariciones: 0, bando: null }, o);
    M.personas.push(p); return p;
  }
  const nombreNuevo = M => D.NOMBRES[ent(M, D.NOMBRES.length)];

  // Acciones posibles ahora.
  function cumple(M, req) {
    const g = pers(M, M.gobernante), fam = casaViva(M).filter(p => p.id !== g.id);
    if (req === 'enfermo') return g.enfermo;
    if (req === 'boda') return edadDe(M, g) <= 65 && casaViva(M).length < 4;
    if (req === 'educar') return fam.some(p => edadDe(M, p) >= 6 && !p.hechos.includes('educado'));
    if (req === 'presentar') return fam.some(p => edadDe(M, p) >= 18 && !p.hechos.includes('presentado'));
    if (req === 'retirar') return edadDe(M, g) >= 50 && !!listo(M, g) && !(g.id === 'solon' && M.paso <= P561); // CA47: Solón no se retira antes de 561
    if (req === 'expedicion') return (M.estacion === 'verano' || M.estacion === 'otoño') && M.ciudad.naves >= 20;
    if (req === 'devolver') return M.prestamos >= 1;
    if (req === 'juicio_amigos') return !!M.juicio && (BANDOS.some(b => M.bandos[b].apoyo >= 55) || M.leyes.heliea === 'en_pie');
    if (req === 'juicio_pagar') return !!M.juicio;
    if (req === 'intriga') return !M.libro.some(x => x.que.startsWith('intriga_'));   // PS2: una intriga por estación
    if (req === 'cobrar') return BANDOS.some(b => ((M.intriga || {}).deben || {})[b] > 0);
    if (req === 'timon') { const t = pers(M, 'timon'); return !!t && vive(M, t) && M.paso <= 2 && !M.libro.some(x => x.que === 'timon_prestar'); }
    return true;
  }
  function listo(M, g) { return casaViva(M).filter(p => p.id !== g.id && edadDe(M, p) >= 20 && p.hechos.length >= 2).sort((a, b) => a.nacio - b.nacio)[0]; }
  function paga(M, c) { return (!(c.plata > 0) || M.ciudad.plata >= c.plata) && (!(c.grano > 0) || M.ciudad.grano >= c.grano); }
  function acciones(M) {
    if (M.fin) return [];
    const a = [], inv = M.estacion === 'invierno';
    const add = x => { if (!(x.lugar === 'puerto' && inv) && paga(M, x.coste)) a.push({ id: x.id, lugar: x.lugar, texto: x.texto, coste: x.coste }); };
    // Dilemas primero: sus salidas son las tres primeras de la Asamblea. Mientras está abierto, la Asamblea solo trata el dilema (las crisis se atienden con su otra salida).
    const dil = D.LEYES.filter(l => l.dilema && ventana(M, l)), abierto = new Set(dil.map(l => l.dilema));
    for (const l of dil) add({ id: 'ley_' + l.id, lugar: 'asamblea', texto: l.accion, coste: l.coste });
    for (const c of M.crisis) for (const k of ['a', 'b']) { if (k === 'b' && c.tipo === 'guerra' && M.ciudad.naves < 10) continue; if (abierto.size && D.CRISIS[c.tipo][k].lugar === 'asamblea') continue; const d = D.CRISIS[c.tipo][k]; add({ id: 'atender_' + k + ':' + c.tipo, lugar: d.lugar, texto: d.texto + ' (' + D.CRISIS[c.tipo].nombre.toLowerCase() + ')', coste: d.coste }); }
    for (const x of D.ACCIONES) if (!x.req || cumple(M, x.req)) add(x);
    for (const d of secuelasAbiertas(M)) for (const s of d.salidas) add({ id: 'dil_' + d.id + '_' + s.id, lugar: s.lugar || d.lugar, texto: d.nombre + ': ' + s.accion, coste: s.coste });   // PS1: las secuelas, junto a los dilemas
    for (const d of D.DILEMAS) if (d.salidas && !DL(M)[d.id] && M.paso >= d.pasos[0] && M.paso <= d.pasos[1]) for (const s of d.salidas) add({ id: 'dil_' + d.id + '_' + s.id, lugar: s.lugar || d.lugar, texto: s.accion, coste: s.coste });
    for (const l of D.LEYES) if (!l.dilema && ventana(M, l)) add({ id: 'ley_' + l.id, lugar: 'asamblea', texto: l.accion, coste: l.coste });
    for (const o of D.OBRAS) if (!M.obras.includes(o.id) && M.paso >= o.desde) add({ id: 'obra_' + o.id, lugar: o.lugar, texto: o.accion, coste: o.coste });
    for (const r of D.RUTAS) if (!M.rutas.includes(r.id)) add({ id: 'ruta_' + r.id, lugar: 'puerto', texto: r.accion, coste: r.coste });
    for (const c of D.COLONIAS) if (!M.colonias.includes(c.id) && M.paso >= c.desde) add({ id: 'colonia_' + c.id, lugar: 'puerto', texto: c.accion, coste: c.coste });
    for (const i of D.ISLAS) if (!M.islas.includes(i.id) && M.paso >= i.desde && M.ciudad.naves >= i.naves) add({ id: 'isla_' + i.id, lugar: 'puerto', texto: i.accion, coste: i.coste });
    a.push({ id: D.CERRAR.id, lugar: D.CERRAR.lugar, texto: D.CERRAR.texto, coste: {} });
    return a;
  }

  // Ley que se puede proponer ahora: sin votar antes, dentro de sus pasos y, si es de un dilema, sin otra salida aprobada.
  function ventana(M, l) { return !M.leyes[l.id] && !D.DILEMAS.some(d => d.ley === l.id && DL(M)[d.id]) && M.paso >= l.pasos[0] && M.paso <= l.pasos[1] && !(l.dilema && D.LEYES.some(y => y.dilema === l.dilema && M.leyes[y.id])); }
  function aplica(M, ef) {
    for (const k in (ef.ciudad || {})) M.ciudad[k] = clamp(M.ciudad[k] + ef.ciudad[k], k === 'plata' ? -999 : 0, k === 'plata' ? 99999 : (k === 'grano' ? 200 : (k === 'naves' ? 999 : 100)));
    for (const b in (ef.bandos || {})) M.bandos[b].apoyo = clamp(M.bandos[b].apoyo + ef.bandos[b], 0, 100);
  }

  // Instantánea de lo que el libro cuenta (ciudad y apoyo de bandos) y su diferencia (solo claves ≠ 0).
  function foto2(M) { const c = M.ciudad; return { grano: c.grano, plata: c.plata, concordia: c.concordia, piedad: c.piedad, naves: c.naves, llanura: M.bandos.llanura.apoyo, costa: M.bandos.costa.apoyo, montana: M.bandos.montana.apoyo }; }
  function dif(a, b) { const d = {}; for (const k in b) if (b[k] !== a[k]) d[k] = b[k] - a[k]; return d; }
  const nomBando = b => { b = b.replace('montana', 'montaña'); return b.charAt(0).toUpperCase() + b.slice(1); };
  const lista = a => a.length ? a.map(nomBando).join(' y ') : 'nadie';
  // Baja un nivel una crisis por una acción del jugador; si llega a 0 se resuelve («lo hiciste tú») y cuenta en los logros.
  function bajaCrisis(M, c) {
    c.nivel--;
    if (c.nivel <= 0) { M.crisis.splice(M.crisis.indexOf(c), 1); nota(M, 'crisis', D.TEXTOS.resueltaTu[c.tipo]); M.logros.crisisVencidas++; if ((c.max || 0) >= 3) M.logros.nivel3Vencidas++; }
  }
  function derogar(M, l) { M.leyes[l.id] = 'derogada'; nota(M, 'ley', fmt(D.TEXTOS.deroga, { nombre: l.nombre })); }
  // Derogación de leyes por un bando (prob. p): una ley en pie cuyo `contra` sea ese bando.
  function derogaContra(M, b, p) { const l = D.LEYES.find(x => M.leyes[x.id] === 'en_pie' && x.contra === b); if (l && az(M) < p) derogar(M, l); }

  function jugar(M, id, o) {
    if (M.fin) return M;
    const x = acciones(M).find(a => a.id === id);
    if (!x) return M;
    M.cuenta.llamadas++;
    if (id === 'cerrar') return cerrar(M);
    const antes = foto2(M), co = x.coste || {};
    if (!id.startsWith('ley_')) { M.ciudad.plata -= co.plata || 0; M.ciudad.grano -= co.grano || 0; }
    const g = pers(M, M.gobernante), fam = casaViva(M).filter(p => p.id !== g.id);
    if (id.startsWith('atender_')) {
      const [k, tipo] = id.slice(8).split(':'), c = M.crisis.find(y => y.tipo === tipo);
      const riesgo = k === 'b' && tipo === 'guerra' ? D.DESASTRE.base + D.DESASTRE.pocas * (M.ciudad.naves < 20 * c.nivel) + D.DESASTRE.pobre * (M.ciudad.plata < 0) : 0;
      if (riesgo > 0 && az(M) < riesgo) {
        M.ciudad.naves = Math.floor(M.ciudad.naves / 2);
        if (M.paso === 11) M.logros.salamina = false;
        if (M.naufragio == null) { M.naufragio = M.paso; avisar(M, 'd10', D.TEXTOS.avisoD10); }
        else if (M.paso > M.naufragio) { M.d10 = true; nota(M, 'aviso', D.TEXTOS.avisoD10); }
        else nota(M, 'aviso', D.TEXTOS.avisoD10);
      } else {
        aplica(M, D.CRISIS[tipo][k].ef);
        if (k === 'b' && tipo === 'guerra' && M.paso === 11 && M.ciudad.naves >= 100) M.logros.salamina = true;
        c.atend = true; bajaCrisis(M, c);
      }
    } else if (id === 'boda') {
      const h = crear(M, { nombre: nombreNuevo(M), nacio: M.anio, casa: M.casa, hechos: ['casado'], preparado: 1 });
      nota(M, 'casa', 'Concertada la boda, nace ' + h.nombre + ' en tu casa.', h.id);
    } else if (id === 'educar') {
      const h = fam.find(p => edadDe(M, p) >= 6 && !p.hechos.includes('educado')); h.hechos.push('educado'); h.preparado = h.hechos.length;
    } else if (id === 'presentar') {
      const h = fam.find(p => edadDe(M, p) >= 18 && !p.hechos.includes('presentado')); h.hechos.push('presentado'); h.preparado = h.hechos.length;
    } else if (id === 'retirar') {
      const h = listo(M, g); M.cuenta.retiros++; nota(M, 'sucesion', fmt(D.TEXTOS.retiro, { nombre: g.nombre }), g.id);
      if (M.ciudad.concordia >= 60 && BANDOS.every(b => M.bandos[b].apoyo >= 40) && !M.crisis.some(c => c.nivel >= 2)) M.logros.retiroSabio = true;
      gobernar(M, h, 'retiro');
    } else if (id === 'salud') {
      if (az(M) < 0.6) { g.enfermo = false; nota(M, 'salud', fmt(D.TEXTOS.cura, { nombre: g.nombre }), g.id); }
      aplica(M, D.ACCIONES.find(y => y.id === id).ef);
    } else if (id.startsWith('ley_')) {
      const l = D.LEYES.find(y => 'ley_' + y.id === id), v = M.votacion = votar(M, l, o && o.arg), w = W(M);
      const si = v.grupos.filter(g => g.si > g.no).map(g => g.bando), no = v.grupos.filter(g => g.si <= g.no).map(g => g.bando);
      const voto = ' (Sí: ' + lista(si) + '; No: ' + lista(no) + '; ' + v.si + ' manos contra ' + v.no + ')';
      if (v.sale) {
        M.ciudad.plata -= co.plata || 0; M.leyes[l.id] = 'en_pie'; aplica(M, l.ef);
        if (l.dilema) DL(M)[l.dilema] = l.id;
        if (l.mundo) Object.assign(w, l.mundo);
        const dl = D.DILEMAS.find(d => d.ley === l.id); if (dl) { DL(M)[dl.id] = l.id; Object.assign(w, dl.mundoLey); }
        nota(M, 'ley', 'La asamblea aprueba «' + l.nombre + '»' + voto);
        const cd = M.crisis.find(y => y.tipo === 'deudas');
        if (l.resuelveDeudas && cd) { cd.nivel = 1; bajaCrisis(M, cd); }
        if (l.frenaDeudas) { nota(M, 'ley', D.TEXTOS.intereses); if (cd) { cd.atend = true; nota(M, 'crisis', D.TEXTOS.sigue.deudas); } }
        // Golpe de los nobles: revuelta a nivel 3 que cae al cerrar esta estación si no se atiende.
        if (l.golpe) { poner(M, 'revuelta', 3, D.TEXTOS.golpeNobles); const r = M.crisis.find(y => y.tipo === 'revuelta'); r.desde = M.paso - 1; r.atend = false; }
      } else {
        nota(M, 'ley', 'La asamblea rechaza «' + l.nombre + '»' + voto);
        if (l.rechazo) { Object.assign(w, l.rechazo.mundo); aplica(M, { bandos: l.rechazo.bandos }); }
      }
    } else if (id.startsWith('dil_')) { decidir(M, id);
    } else if (id.startsWith('obra_')) {
      const o = D.OBRAS.find(y => 'obra_' + y.id === id); M.obras.push(o.id); aplica(M, o.ef); nota(M, 'obra', 'Atenas levanta: ' + o.nombre + '.');
    } else if (id.startsWith('ruta_')) {
      const r = D.RUTAS.find(y => 'ruta_' + y.id === id); M.rutas.push(r.id); aplica(M, r.ef || {}); nota(M, 'ruta', 'Se abre: ' + r.nombre + '.');
    } else if (id.startsWith('colonia_')) {
      const c = D.COLONIAS.find(y => 'colonia_' + y.id === id); M.colonias.push(c.id); aplica(M, c.ef); nota(M, 'colonia', 'Los colonos parten hacia ' + c.nombre + '.');
    } else if (id.startsWith('isla_')) {
      const i = D.ISLAS.find(y => 'isla_' + y.id === id); M.islas.push(i.id); nota(M, 'isla', i.nombre + ' se alía con Atenas.');
    } else if (id === 'expedicion') {
      if (az(M) < D.EXPEDICION.prob) { M.ciudad.plata += D.EXPEDICION.botin; nota(M, 'expedicion', D.TEXTOS.botin); }
      else {
        M.ciudad.naves = Math.max(0, M.ciudad.naves - D.EXPEDICION.perdida);
        if (!M.juicio) { M.juicio = { desde: M.paso, causa: 'expedicion' }; if (M.avisos.d8 == null) M.avisos.d8 = M.paso; }
        nota(M, 'aviso', D.TEXTOS.juicioExpedicion);
      }
    } else if (id.startsWith('intriga_')) intriga(M, id.slice(8));
    else if (id === 'devolver') M.prestamos = Math.max(0, M.prestamos - 1);
    else if (id === 'juicio_amigos') { M.juicio = null; nota(M, 'juicio', 'Tus amigos hablan por ti y el tribunal te absuelve.'); }
    else if (id === 'juicio_pagar') { M.juicio = null; M.prestamos = 0; nota(M, 'juicio', 'Pagas la multa y el juicio se cierra.'); }
    else {
      aplica(M, D.ACCIONES.find(y => y.id === id).ef);
      if (id === 'prestamo') M.prestamos++;
    }
    if (id === 'ofrenda') M.cuenta.ofrendas = (M.cuenta.ofrendas || 0) + 1;
    rasgosGana(M);
    M.libro.push({ que: id, texto: x.texto, cambios: dif(antes, foto2(M)) });
    if (!M.fin && --M.ratos <= 0) cerrar(M);
    return M;
  }

  /* PS2 (propuesta 7): intrigas en las casas. M.intriga = { deben: { bando: n }, pillado: n } */
  const NOM_B = { llanura: 'la Llanura', costa: 'la Costa', montana: 'la Montaña' };
  function intriga(M, que) {
    const I = D.INTRIGA, S = M.intriga || (M.intriga = { deben: {}, pillado: 0 }); S.deben = S.deben || {};
    const orden = BANDOS.slice().sort((a, b) => M.bandos[a].apoyo - M.bandos[b].apoyo), flojo = orden[0];
    if (que === 'favor') { aplica(M, { bandos: { [flojo]: I.favor } }); S.deben[flojo] = (S.deben[flojo] || 0) + 1; nota(M, 'intriga', 'Haces un favor a las casas de ' + NOM_B[flojo] + '. Te deben una.'); }
    else if (que === 'cobrar') { const b = BANDOS.filter(x => S.deben[x] > 0).sort((a, c) => M.bandos[a].apoyo - M.bandos[c].apoyo)[0]; S.deben[b]--; aplica(M, { bandos: { [b]: I.cobrar }, ciudad: { concordia: 2 } }); nota(M, 'intriga', 'Cobras el favor: ' + NOM_B[b] + ' te devuelve el apoyo.'); }
    else if (que === 'rumor') {
      const otros = BANDOS.filter(b => b !== flojo), riesgo = I.riesgo * (tieneRasgo(M, 'confiado') ? 1.5 : 1);
      if (az(M) < riesgo) { S.pillado = (S.pillado || 0) + 1; aplica(M, { ciudad: { concordia: I.pillado.concordia }, bandos: { llanura: I.pillado.bandos, costa: I.pillado.bandos, montana: I.pillado.bandos } }); nota(M, 'intriga', 'Se descubre tu rumor contra ' + NOM_B[flojo] + '. Toda la ciudad lo comenta.'); }
      else { aplica(M, { bandos: { [otros[0]]: I.rumor, [otros[1]]: I.rumor } }); nota(M, 'intriga', 'Corre tu rumor contra ' + NOM_B[flojo] + ': los demás se apartan de ellos y se acercan a ti.'); }
    }
  }
  /* PS3 (propuesta 10): rasgos. M.rasgos = { id: id de la persona que lo ganó }. Cada rasgo, una vez por partida. */
  const RASGO_SI = {
    salamina: M => DL(M).salamina === 'zarpar' && !W(M).navesPerdidas, deudores: M => !!M.leyes && (M.leyes.seisactia === 'en_pie' || M.leyes.reparto === 'en_pie'),
    piadoso: M => (M.cuenta.ofrendas || 0) >= 3, mediador: M => DL(M).anarquia === 'diez' || DL(M).acreedores === 'ejemplo',
    confiado: M => DL(M).guardia === 'dar', intrigante: M => ((M.intriga || {}).pillado || 0) >= 1 };
  const tieneRasgo = (M, id) => !!M.rasgos && M.rasgos[id] === M.gobernante;
  function rasgoVoto(M, b) { let t = 0; if (!M.rasgos) return 0; for (const r of D.RASGOS || []) if (M.rasgos[r.id] === M.gobernante) t += (r.voto || {})[b] || 0; return t; }
  function rasgosGana(M) {
    for (const r of D.RASGOS || []) {
      if ((M.rasgos || {})[r.id] || !RASGO_SI[r.id] || !RASGO_SI[r.id](M)) continue;
      (M.rasgos = M.rasgos || {})[r.id] = M.gobernante; const g = pers(M, M.gobernante);
      nota(M, 'rasgo', 'Ahora dicen de ' + g.nombre + ': «' + r.n + '», por ' + r.por + '. ' + r.ef + '.', g.id);
    }
  }
  const rasgosDe = M => (D.RASGOS || []).filter(r => M.rasgos && M.rasgos[r.id] === M.gobernante).map(r => ({ id: r.id, n: r.n, por: r.por, ef: r.ef }));
  function derrota(M, id) {
    const d = D.TEXTOS.derrota[id];
    M.fin = { clase: 'derrota', id, nombre: d.nombre, texto: d.texto, anio: M.anio };
    M.cuenta.derrotas[id] = (M.cuenta.derrotas[id] || 0) + 1;
    nota(M, 'derrota', d.nombre + '. ' + d.texto);
  }

  // PN9 (CA5): el relevo queda en M.relevo para que la pantalla lo cuente (escena y «Ahora eres…»). Se borra al cerrar la estación en que se ve.
  const BANDO_N = { llanura: 'la Llanura', costa: 'la Costa', montana: 'la Montaña' };
  const casaN = c => 'de la casa ' + String(c || '').replace(/^./, x => x.toUpperCase());
  function relevo(M, v, p, como, y) {
    const causa = como === 'retiro' ? 'retiro' : como === 'golpe' ? 'golpe' : 'muerte', ea = (y != null ? y : M.anio) - p.nacio, // PN12: edad en el año del relevo, no tras el salto
      ev = edadDe(M, v), b = BANDOS.find(k => M.bandos[k].jefe === p.id);
    const quien = como === 'heredero' && p.casa === v.casa && p.nacio - v.nacio >= 15 ? 'hijo de ' + v.nombre : casaN(p.casa);
    const comoMurio = v.id === 'solon' ? 'murió en paz' /* PN12: Solón murió de viejo, h. 560/559 (Plutarco, Solón 32; spec Historia 4) */ : M.crisis.some(c => c.tipo === 'peste') ? 'murió en la peste' : v.enfermo ? 'murió tras su enfermedad' : 'murió en paz';
    const porque = causa === 'retiro' ? v.nombre + ' se retiró a su casa y te dejó el gobierno; los bandos te miran.'
      : causa === 'golpe' ? 'Tus hombres tomaron la acrópolis y ' + v.nombre + ' tuvo que irse.'
      : como === 'bando' ? v.nombre + ' ' + comoMurio + ' sin heredero preparado. ' + (b ? BANDO_N[b].replace(/^./, x => x.toUpperCase()) + ', que era quien más le apoyaba, te puso a ti, su jefe.' : 'Su bando más fiel te puso a ti.')
      : (quien.startsWith('hijo') ? 'Tu padre ' : v.nombre + ' ') + comoMurio + '; los bandos te miran.';
    M.relevo = { causa, como: como || 'heredero', de: { id: v.id, nombre: v.nombre, edad: ev }, a: { id: p.id, nombre: p.nombre, casa: p.casa, edad: ea }, porque, anio: y, paso: M.paso,
      frase: 'Ahora eres ' + p.nombre + ', ' + quien + ', ' + ea + ' años. ' + porque };
  }
  function gobernar(M, p, como, anio) {
    const y = anio != null ? anio : M.anio, t = M.linaje[M.linaje.length - 1]; if (t && t.hasta == null) t.hasta = y;
    const v = pers(M, M.gobernante); if (v && v.id !== p.id) relevo(M, v, p, como, y);
    M.linaje.push({ id: p.id, nombre: p.nombre, casa: p.casa, desde: y, hasta: null, como: como || 'heredero' });
    M.gobernante = p.id; M.casa = p.casa; M.aviso = false; p.apariciones++; M.cuenta.sucesiones++;
    nota(M, 'sucesion', fmt(D.TEXTOS.sucesion, { nombre: p.nombre }), p.id);
  }

  // Sucesión: heredero preparado, si no jefe del bando que más te apoya (≥ 50), si no extinción.
  function sucede(M, g) {
    // PN12 (CA47): a Solón le sucede su hijo Fócilo si vive y tiene edad, aunque no esté preparado; si no, la regla general.
    const f = g.id === 'solon' ? pers(M, 'focilo') : null, h = (f && vive(M, f) && edadDe(M, f) >= 20 ? f : null) || listo(M, g);
    if (h) return gobernar(M, h, 'heredero', g.murio);
    const orden = BANDOS.slice().sort((a, b) => M.bandos[b].apoyo - M.bandos[a].apoyo), b = orden[0];
    if (M.bandos[b].apoyo < 50) return derrota(M, 'd11');
    let j = pers(M, M.bandos[b].jefe);
    if (!j || !vive(M, j) || edadDe(M, j) < 20) j = M.personas.find(p => p.real && p.bando === b && vive(M, p) && edadDe(M, p) >= 20 && p.id !== g.id);
    if (!j) { j = crear(M, { nombre: nombreNuevo(M), nacio: (g.murio != null ? g.murio : M.anio) - 30 - ent(M, 15), casa: D.CASAS_INV[ent(M, D.CASAS_INV.length)], bando: b }); }
    M.bandos[b].jefe = j.id;
    gobernar(M, j, 'bando', g.murio);
    if (j.casa !== g.casa) derogaContra(M, b, D.DEROGA.probSucesion);
  }

  // Salto de años: envejecer, enfermar y morir; jefes de bando nuevos; sucesión.
  function salto(M, dest) {
    const n = dest - M.anio, anios = [];
    if (n >= 1) for (let y = M.anio + 1; y <= dest; y++) anios.push(y); else anios.push(M.anio);
    const peste = M.crisis.some(c => c.tipo === 'peste') ? 2 : 1, g0 = M.gobernante;
    // PN12 (CA47, D25): Solón llega vivo a 561 (licencia de juego: no enferma ni muere antes) y muere al cerrar esa estación
    // (Plutarco, Solón 32: h. 560/559; histórico). Su muerte abre el relevo a su hijo Fócilo (inventado, licencia de juego).
    // Fócilo tampoco enferma ni muere antes de heredar en 561 (licencia de juego: el relevo de D25 siempre pasa al hijo).
    // Quien acaba de llegar al gobierno en esta estación (retiro) no muere en el salto que la cierra: su relevo se ve entero (licencia de juego).
    const nuevo = !!(M.relevo && M.relevo.paso === M.paso && M.relevo.a.id === g0);
    const sol = pers(M, 'solon'), guarda = M.paso < P561, finSolon = M.paso === P561 && g0 === 'solon' && sol && sol.murio == null;
    if (finSolon) { sol.murio = sol.muerteHist; sol.enfermo = false; nota(M, 'muerte', fmt(D.TEXTOS.muerte, { nombre: sol.nombre, edad: edadDe(M, sol) }), sol.id); M.cuenta.muertesGob++; }
    for (const y of anios) for (const p of M.personas) {
      if (p.murio != null || p.nacio > y || (guarda && p.id === 'solon') || (p.id === 'focilo' && (guarda || finSolon)) || (nuevo && p.id === g0)) continue;
      const e = y - p.nacio, sobre = Math.max(0, e - 60), real = p.real && p.muerteHist != null && p.id !== g0;
      const muere = () => { p.murio = real ? p.muerteHist : y; p.enfermo = false; M.anio = y; if (p.real || p.casa === M.casa || p.id === g0) nota(M, 'muerte', fmt(D.TEXTOS.muerte, { nombre: p.nombre, edad: e }), p.id); if (p.id === g0) M.cuenta.muertesGob++; };
      if (real) { if (y >= p.muerteHist) muere(); continue; }
      if (p.enfermo) { if (az(M) < (0.12 + 0.01 * sobre) * peste) muere(); else if (az(M) < 0.25) p.enfermo = false; }
      else { if (e >= 60 && az(M) < (0.03 + 0.012 * sobre) * peste) { p.enfermo = true; if (p.id === g0) nota(M, 'salud', fmt(D.TEXTOS.enferma, { nombre: p.nombre }), p.id); } else if (az(M) < 0.004 * peste) muere(); }
    }
    M.anio = dest >= M.anio ? dest : M.anio;
    if (n >= 1) nota(M, 'salto', fmt(D.TEXTOS.salto, { n }));
    if (n > 1) M.salto = { n, largo: n >= 10, desde: dest - n, hasta: dest, lineas: lineasSalto(M, dest - n, dest, n) };
    for (const b of BANDOS) {
      M.bandos[b].apoyo = Math.round(M.bandos[b].apoyo + (D.DERIVA.apoyo - M.bandos[b].apoyo) * 0.3);
      let j = pers(M, M.bandos[b].jefe);
      if (!j || !vive(M, j) || edadDe(M, j) < 20) { j = M.personas.find(p => p.real && p.bando === b && vive(M, p) && edadDe(M, p) >= 20); M.bandos[b].jefe = j ? j.id : null; }
    }
    M.ciudad.grano = Math.round(M.ciudad.grano + (50 - M.ciudad.grano) * 0.5);
    M.ciudad.plata = Math.round(M.ciudad.plata + (40 - M.ciudad.plata) * 0.3);
    const g = pers(M, g0);
    if (g.murio != null) sucede(M, g);
  }

  // PN9 (CA4): 1 línea en el salto corto; 3 en los largos con historia propia (D.SALTOS, fuentes allí). Cambian según lo hecho.
  function lineasSalto(M, desde, hasta, n) {
    const S = D.SALTOS[desde + ':' + hasta], solon = pers(M, 'solon');
    if (S) return S.lineas.map(l => l === '{solon}' ? (solon && vive(M, solon) ? 'Solón volvió de su viaje.' : 'Solón no volvió a ver Atenas.') : l);
    const ley = Object.values(M.leyes).includes('en_pie');
    const resto = ley ? 'Las tablas de tus leyes siguen en el ágora; los bandos, también.' : M.obras.length ? 'Tus obras siguen en pie; los bandos, también.' : 'En las tablas del ágora no hay ley tuya; los bandos siguen esperando.';
    return ['Pasan ' + (D.NUM_LETRA[n] || n) + ' años. ' + resto];
  }

  // Resuelve la estación y salta a la siguiente.
  function cerrar(M) {
    if (M.fin) return M;
    const antes = foto2(M);
    cerrar0(M);
    M.libro.push({ que: 'cerrar', texto: 'Cierre de la estación', cambios: dif(antes, foto2(M)) });
    M.libroPrev = M.libro; M.libro = [];
    if (!M.fin && M.foto) { M.foto = null; M.foto = JSON.stringify(M); }
    return M;
  }
  function cerrar0(M) {
    const es = D.ESTACION[M.estacion], cu = M.ciudad;
    M.cuenta.estaciones++; M.nuevas = 0; M.salto = null; if (M.relevo && M.relevo.paso < M.paso) M.relevo = null; // el relevo se ve al menos una estación entera
    // CA12: cerrar sin hacer nada tiene un aviso y un coste visible (M.descuido: estaciones seguidas sin actuar).
    if (M.ratos >= 4) { M.descuido = (M.descuido || 0) + 1; avisar(M, 'descuido', D.TEXTOS.descuido); cu.concordia = clamp(cu.concordia - D.DERIVA.descuido, 0, 100); } else M.descuido = 0;
    cu.plata += es.plata + D.RUTAS.reduce((n, r) => n + (M.rutas.includes(r.id) ? r.renta : 0), 0) - Math.floor(cu.naves / D.FLOTA.cadaNaves); cu.grano = clamp(cu.grano + es.grano, 0, 200);
    if (es.mala && az(M) < es.mala) { cu.grano = clamp(cu.grano + es.malaGrano, 0, 200); nota(M, 'cosecha', 'La cosecha sale mala.'); }
    for (const c of M.crisis) if (c.tipo === 'guerra' || c.tipo === 'deudas') cu.plata -= 3 * c.nivel;
    // Crisis sin atender suben; nivel 3 sin atender = derrota (nunca en la estación en que aparece).
    for (const c of M.crisis.slice()) {
      if (c.desde === M.paso || c.atend) continue;
      if (c.nivel >= 3) { const d = D.CRISIS[c.tipo].derrota; return derrota(M, c.tipo === 'revuelta' && cu.concordia < 25 ? 'd4' : d), M; }
      c.nivel++; c.max = Math.max(c.max || 0, c.nivel); if (c.nivel === 3) M.cuenta.susto = true; if (c.nivel === 3 && !c.aviso) { c.aviso = true; avisarCrisis(M, c.tipo); }
    }
    // Las que siguen sin atender lo dicen (no «queda atrás»).
    for (const c of M.crisis) if (!c.atend && c.tipo !== 'hambre') nota(M, 'crisis', D.TEXTOS.sigue[c.tipo]);
    for (const c of M.crisis) c.atend = false;
    if (cu.grano < 25) poner(M, 'hambre', 1, D.TEXTOS.causaHambre); else if (cu.grano >= 50) { const h = M.crisis.find(c => c.tipo === 'hambre'); if (h) { M.crisis.splice(M.crisis.indexOf(h), 1); nota(M, 'crisis', D.TEXTOS.cedeSola.hambre); } }
    cu.piedad = clamp(cu.piedad - D.DERIVA.piedad, 0, 100);
    if (cu.piedad < 30 && az(M) < 0.1 && !M.nuevas) poner(M, 'peste', 1, D.TEXTOS.causaPeste);
    // Bandos y concordia.
    let bajos = 0;
    for (const b of BANDOS) { const a = M.bandos[b].apoyo; if (a < 30) bajos++; M.bajo[b] = a < 10 ? M.bajo[b] + 1 : 0; }
    cu.concordia = clamp(cu.concordia + (bajos >= 2 ? D.DERIVA.concordiaMal : D.DERIVA.concordiaBien), 0, 100);
    if (cu.concordia < D.DEROGA.concordia) { const fuerte = BANDOS.slice().sort((a, b) => M.bandos[b].apoyo - M.bandos[a].apoyo)[0]; derogaContra(M, fuerte, D.DEROGA.prob); }
    if (BANDOS.some(b => M.bajo[b] >= 2)) return derrota(M, 'd2'), M;
    if (BANDOS.some(b => M.bajo[b] === 1)) avisar(M, 'd2', D.TEXTOS.avisoD2);
    if (M.paso >= D.OSTRACISMO.desdePaso && BANDOS.filter(b => M.bandos[b].apoyo < D.OSTRACISMO.apoyo).length >= 2) {
      if (M.ostraka != null && M.ostraka < M.paso) return derrota(M, 'd1'), M;
      if (M.ostraka == null) { M.ostraka = M.paso; avisar(M, 'd1', D.TEXTOS.avisoD1); }
    } else M.ostraka = null;
    if (!M.juicio && M.prestamos >= D.JUICIO.prestamos) { M.juicio = { desde: M.paso, causa: 'deudas' }; avisar(M, 'd8', D.TEXTOS.avisoD8); }
    if (M.juicio && M.paso > M.juicio.desde) return derrota(M, 'd8'), M;
    if (M.d10) return derrota(M, 'd10'), M;
    if (M.ciudad.naves >= 40) M.naufragio = null;
    M.negativos = cu.plata < 0 ? M.negativos + 1 : 0;
    if (M.negativos === 1) avisar(M, 'd7', D.TEXTOS.avisoD7);
    if (M.negativos >= 2) return derrota(M, 'd7'), M;
    // Aviso de sucesión.
    const g = pers(M, M.gobernante);
    if (edadDe(M, g) >= 60 && !listo(M, g) && !M.aviso) { M.aviso = true; avisar(M, 'd11', D.TEXTOS.avisoSucesion, g.id); }
    // Siguiente paso del calendario.
    const sig = M.paso + 1, ultimo = sig >= D.CALENDARIO.length;
    salto(M, ultimo ? D.CIERRE.anio : D.CALENDARIO[sig].anio);
    if (M.fin) return M;
    M.paso = sig;
    if (ultimo) { nota(M, 'epoca', D.CIERRE.linea); M.fin = finalDe(M); return M; }
    entrar(M);
    return M;
  }

  // Tras una derrota: vuelve a la foto de la estación, con el azar avanzado.
  function repetir(M) {
    if (!M.fin || M.fin.clase !== 'derrota' || !M.foto) return M;
    const N = JSON.parse(M.foto), cuenta = M.cuenta;
    cuenta.repeticiones++;
    N.cuenta = cuenta; N.foto = M.foto;
    N.rng = (M.rng ^ 0x9E3779B1) | 0; az(N);
    return N;
  }

  // Toda amenaza con su derrota, cuándo cae y las acciones que la evitan (§5.2).
  function amenazas(M) {
    const r = [], g = pers(M, M.gobernante), orden = BANDOS.slice().sort((a, b) => M.bandos[a].apoyo - M.bandos[b].apoyo);
    for (const c of M.crisis) if (c.nivel >= 2) r.push({ derrota: c.tipo === 'revuelta' && M.ciudad.concordia < 25 ? 'd4' : D.CRISIS[c.tipo].derrota, texto: D.TEXTOS.aviso3[c.tipo], cuando: c.nivel >= 3 && c.desde !== M.paso ? 'al cerrar' : 'pronto', salidas: ['atender_a:' + c.tipo, 'atender_b:' + c.tipo] });
    if (M.ostraka != null) r.push({ derrota: 'd1', texto: D.TEXTOS.avisoD1, cuando: 'al cerrar', salidas: ['favor_' + orden[0], 'discurso'] });
    if (M.juicio) r.push({ derrota: 'd8', texto: D.TEXTOS.avisoD8, cuando: M.paso > M.juicio.desde ? 'al cerrar' : 'pronto', salidas: ['juicio_amigos', 'juicio_pagar'] });
    if (M.naufragio != null) r.push({ derrota: 'd10', texto: D.TEXTOS.avisoD10, cuando: 'pronto', salidas: ['naves'] });
    if (M.ciudad.plata < 0) r.push({ derrota: 'd7', texto: D.TEXTOS.avisoD7, cuando: M.negativos >= 1 ? 'al cerrar' : 'pronto', salidas: ['gravar', 'prestamo'] });
    for (const b of orden) if (M.bandos[b].apoyo < 10) r.push({ derrota: 'd2', texto: D.TEXTOS.avisoD2, cuando: M.bajo[b] >= 1 ? 'al cerrar' : 'pronto', salidas: ['favor_' + b] });
    // PN9: el dilema de las deudas deja su amenaza según lo que se eligió (o no se eligió). Textos en D.TEXTOS.esperaDeudas.
    if (M.paso <= 2) { const k = ['seisactia', 'reparto', 'intereses'].find(id => M.leyes[id] === 'en_pie') || (M.paso <= 1 ? 'nada' : null), E = k && D.TEXTOS.esperaDeudas[k];
      if (E) r.push({ derrota: 'd3', tipo: 'dilema', texto: E.texto, cuando: 'pronto', salidas: E.salidas.slice() }); }
    if (edadDe(M, g) >= 60 && !listo(M, g)) r.push({ derrota: 'd11', texto: D.TEXTOS.avisoSucesion, cuando: 'pronto', salidas: ['boda', 'educar', 'presentar'] });
    return r;
  }

  function resumen(M) {
    const g = pers(M, M.gobernante);
    return { anio: M.anio, estacion: M.estacion, ratos: M.ratos, paso: M.paso, gobernante: g.nombre, edad: edadDe(M, g), enfermo: g.enfermo, casa: M.casa, ciudad: Object.assign({}, M.ciudad),
      bandos: BANDOS.map(b => ({ id: b, apoyo: M.bandos[b].apoyo })), crisis: M.crisis.map(c => ({ tipo: c.tipo, nivel: c.nivel })), fin: M.fin,
      plata: M.ciudad.plata, naves: M.ciudad.naves, descuido: M.descuido || 0, estacionN: M.paso + 1, de: 12, amenazas: amenazas(M), leyes: Object.assign({}, M.leyes), guia: D.TEXTOS.guia,
      rasgos: rasgosDe(M), deben: Object.assign({}, (M.intriga || {}).deben), relevo: M.relevo || null, salto: M.salto || null, suceso: sucesoDe(M), votacion: M.votacion || null, dilemas: Object.assign({}, DL(M)), mundo: mundoDe(M), timon: timonDe(M) };
  }

  // PN12 (CA19): el suceso histórico de la estación en curso, con su fuente y la escena 3D que lo enseña (o null).
  function sucesoDe(M) { const c = D.CALENDARIO[M.paso]; return c ? { nombre: c.nombre, linea: c.linea, etiqueta: c.etiqueta, fuente: c.fuente, escena: c.escena || null, deVerdad: c.deVerdad } : null; }
  // PN11 (CA20): Timón vuelve a tu puerta. null hasta que vuelve; `vuelve` es true solo en la estación en que vuelve.
  function timonDe(M) { const h = M.hilos.find(x => x.id === 'campesino'), t = h && h.vuelta; return t ? { vuelve: t.paso === M.paso, estado: t.estado, frase: t.frase, paso: t.paso } : null; }
  // PN10 (CA16, CA23): marcas para la ciudad 3D; una señal por ley aprobada (axones de madera las de Solón, estelas después).
  function mundoDe(M) {
    const senales = D.LEYES.filter(l => M.leyes[l.id]).map(l => { const t = l.pasos[0] <= 2 ? 'axon' : 'estela'; return { ley: l.id, tipo: t, derogada: M.leyes[l.id] === 'derogada', etiqueta: D.SENALES[t].etiqueta, fuente: D.SENALES[t].fuente }; });
    return Object.assign({}, W(M), { senales });
  }
  // Ids de acción de cada salida de cada dilema (para la pantalla y las pruebas).
  function salidasDilemas() {
    return D.DILEMAS.map(d => ({ id: d.id, n: d.n, nombre: d.nombre, salidas: (d.leyes || []).map(x => 'ley_' + x).concat((d.salidas || []).map(s => 'dil_' + d.id + '_' + s.id), d.ley ? ['ley_' + d.ley] : []) }));
  }
  function firma(M) {
    const s = JSON.stringify(Object.assign({}, M, { foto: null })); let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  // ---- PN2, encargo 3: finales y crónica (PL10-PN2 §6–7). ----
  const enPie = M => D.LEYES.filter(l => M.leyes[l.id] === 'en_pie');
  const faltan = (n, uno, varios) => n === 1 ? 'te faltó ' + uno : 'te faltaron ' + n + ' ' + varios;
  const lcPrim = s => s.charAt(0).toLowerCase() + s.slice(1);
  const iguales = M => { const u = M.linaje.slice(-3), c = u[u.length - 1].casa; return u.filter(x => x.casa === c).length; };
  // Condición, progreso (0–1) y falta en palabras de cada final. null = sin progreso (no se roza).
  const CONDS = {
    salvador: { ok: M => !!M.logros.salamina, prog: M => M.ciudad.naves / 100, falta: M => M.ciudad.naves < 100 ? faltan(100 - M.ciudad.naves, 'una nave', 'naves') : 'no ganaste la guerra de Salamina con tus naves' },
    democracia: { ok: M => M.leyes.tribus === 'en_pie' && M.ciudad.concordia >= 50, prog: M => (M.leyes.tribus === 'en_pie' ? 0.5 : 0) + M.ciudad.concordia / 100,
      falta: M => { const t = M.leyes.tribus !== 'en_pie', c = M.ciudad.concordia < 50; return t && c ? 'te faltaron la ley de las diez tribus y más concordia en la ciudad' : t ? 'te faltó la ley de las diez tribus' : 'te faltó concordia en la ciudad'; } },
    legislador: { ok: M => enPie(M).length >= 3, prog: M => enPie(M).length / 3, falta: M => faltan(3 - enPie(M).length, 'una ley', 'leyes') },
    hegemonia: { ok: M => M.islas.length >= 3, prog: M => M.islas.length / 3, falta: M => faltan(3 - M.islas.length, 'una isla', 'islas') },
    dinastia: { ok: M => M.linaje.length >= 3 && iguales(M) === 3, prog: M => iguales(M) / 3, falta: M => faltan(3 - iguales(M), 'una generación de tu casa', 'generaciones de tu casa') },
    edad_oro: { ok: M => M.obras.length >= 3, prog: M => M.obras.length / 3, falta: M => faltan(3 - M.obras.length, 'una obra', 'obras') },
    metropoli: { ok: M => M.colonias.length >= 2, prog: M => M.colonias.length / 2, falta: M => faltan(2 - M.colonias.length, 'una colonia', 'colonias') },
    comercio: { ok: M => M.rutas.length >= 3, prog: M => M.rutas.length / 3, falta: M => faltan(3 - M.rutas.length, 'una ruta', 'rutas') },
    retiro_sabio: { ok: M => !!M.logros.retiroSabio, prog: null },
    ciudad_libre: { ok: () => true, prog: null }
  };
  const nombresDe = (arr, tab) => arr.map(id => tab.find(x => x.id === id).nombre);
  const unir = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
  const legadoDe = (M, id) => {
    if (id === 'edad_oro' && M.obras.length) return 'La obra primera: ' + nombresDe(M.obras, D.OBRAS)[0];
    if (id === 'metropoli' && M.colonias.length) return 'Las colonias de ' + unir(nombresDe(M.colonias, D.COLONIAS));
    return D.FINALES.find(f => f.id === id).legado;
  };
  // Elige el final más alto que se cumple y apunta los rozados.
  function finalDe(M) {
    const t = M.linaje[M.linaje.length - 1]; if (t && t.hasta == null) t.hasta = M.anio;
    const elegido = D.FINALES.find(f => CONDS[f.id].ok(M)), rozados = [];
    for (const f of D.FINALES) { const c = CONDS[f.id]; if (f === elegido || !c.prog || c.prog(M) < 0.5) continue; const ok = c.ok(M); rozados.push({ id: f.id, nombre: f.nombre, falta: ok ? 'también lo lograste, pero pesó más ' + lcPrim(elegido.nombre) : c.falta(M), cumplido: ok }); }
    return { clase: 'final', id: elegido.id, nombre: elegido.nombre, texto: elegido.texto, anio: M.anio, legado: legadoDe(M, elegido.id), rozados };
  }

  const aC = a => Math.abs(a) + ' a.C.';
  const trama = M => {
    const f = M.fin, fin = f ? f.nombre : 'cronista sin final';
    let id;
    if (f && f.clase === 'derrota') id = 'tragedia';
    else if (f && M.cuenta.repeticiones > 0) id = 'renacimiento';
    else if (f) id = { salvador: 'monstruo', dinastia: 'pobre_rico', legislador: 'viaje', retiro_sabio: 'viaje', hegemonia: 'busqueda', metropoli: 'busqueda', comercio: 'busqueda', edad_oro: 'busqueda', democracia: 'comedia', ciudad_libre: M.logros.nivel3Vencidas > 0 ? 'monstruo' : 'viaje' }[f.id];
    else id = M.logros.nivel3Vencidas > 0 ? 'monstruo' : 'viaje';
    const t = D.TRAMAS.find(x => x.id === id);
    return { id, nombre: t.nombre, linea: fmt(t.plantilla, { fin: lcPrim(fin) }), etiqueta: t.etiqueta, fuente: t.fuente };
  };
  const COMO = { inicio: 'abrió la época', heredero: 'heredó el cargo', bando: 'llegó al poder con el apoyo de un bando', retiro: 'recibió el cargo de quien se retiraba' };
  // Crónica de la época: solo texto, hecho con lo que pasó en la partida (no usa el azar y no toca M).
  function cronica(M) {
    const f = M.fin, fa = f && f.clase === 'final', fd = f && f.clase === 'derrota', hoy = f ? f.anio : M.anio, P = [];
    const g0 = pers(M, M.linaje[0].id), caso = (f && f.clase) || 'curso';
    P.push('En ' + aC(M.linaje[0].desde) + ' ' + g0.nombre + ', de la casa de ' + M.linaje[0].casa.replace(/^./, c => c.toUpperCase()) + ', empezó a gobernar Atenas. Las deudas ahogaban a los campesinos y la ciudad pedía una mano firme.');
    const L = M.linaje.slice(0, 5).map((x, i) => { const sg = M.linaje[i + 1], p = pers(M, x.id); let h = x.hasta == null ? hoy : x.hasta; if (p && p.murio != null && p.murio >= x.desde && p.murio < h && !(sg && sg.como === 'retiro')) h = p.murio; return x.nombre + (p && p.casa !== M.linaje[0].casa ? ' (casa de ' + p.casa.replace(/^./, c => c.toUpperCase()) + ')' : '') + (x.hasta == null && !f ? ' gobierna desde ' + aC(x.desde) : ' gobernó de ' + Math.abs(x.desde) + ' a ' + aC(h)) + ' y ' + (COMO[x.como] || 'llegó al poder') + '.'; });
    P.push(L.join(' ') + (M.linaje.length > 5 ? ' Después vinieron otros ' + (M.linaje.length - 5) + '.' : ''));
    const h3 = [], leyes = enPie(M).map(l => l.nombre), der = D.LEYES.filter(l => M.leyes[l.id] === 'derogada').map(l => l.nombre);
    if (leyes.length) h3.push('La asamblea aprobó ' + (leyes.length === 1 ? 'una ley' : leyes.length + ' leyes') + ' que seguían en pie: ' + unir(leyes.map(n => '«' + n + '»')) + '.');
    if (der.length) h3.push('Cayeron las leyes ' + unir(der.map(n => '«' + n + '»')) + '.');
    if (M.obras.length) h3.push('Se alzaron ' + unir(nombresDe(M.obras, D.OBRAS).map(lcPrim)) + '.');
    if (M.rutas.length) h3.push('Los barcos abrieron ' + unir(nombresDe(M.rutas, D.RUTAS).map(lcPrim)) + '.');
    if (M.colonias.length) h3.push('Salieron colonos hacia ' + unir(nombresDe(M.colonias, D.COLONIAS)) + '.');
    if (M.islas.length) h3.push('Se aliaron con Atenas ' + unir(nombresDe(M.islas, D.ISLAS)) + '.');
    if (M.logros.crisisVencidas) h3.push((M.logros.crisisVencidas === 1 ? 'La ciudad venció una crisis' : 'La ciudad venció ' + M.logros.crisisVencidas + ' crisis') + (M.logros.nivel3Vencidas ? ', y ' + (M.logros.nivel3Vencidas === 1 ? 'una estuvo' : M.logros.nivel3Vencidas + ' estuvieron') + ' a punto de hundirla.' : '.'));
    P.push(h3.length ? h3.join(' ') : 'De aquellos años no quedó ley, obra ni ruta que mereciera una tabla de bronce.');
    const h4 = M.hilos.flatMap(h => (h.cron || D.HILOS.find(x => x.id === h.id).etapas.slice(0, h.paso).map(e => e.cronista)).filter(Boolean)).slice(0, 4);
    const idsGob = M.linaje.map(x => x.id), mu = M.cronica.filter(c => c.tipo === 'muerte' && (idsGob.includes(c.quien) || (pers(M, c.quien) || {}).real)).slice(0, 4).map(c => aC(c.anio).replace(/^/, 'En ') + ', ' + c.texto.replace(' muere a los ', ' murió a los '));
    P.push((h4.length ? h4.join(' ') + ' ' : 'En la calle se habló poco de ti. ') + (mu.length ? mu.join(' ') : 'Ningún hombre ilustre murió en aquellos años.'));
    if (fa) P.push(f.nombre + '. ' + f.texto + ' El legado: «' + f.legado + '». ' + (f.rozados.length ? f.rozados.map(r => 'Pudiste ser ' + lcPrim(r.nombre) + ': ' + r.falta + '.').join(' ') : 'Ningún otro nombre estuvo cerca.'));
    else if (fd) P.push('En ' + aC(f.anio) + ' llegó el fin: ' + f.nombre + '. ' + f.texto + (legadoCurso(M) ? ' Quedó de ti ' + legadoCurso(M) + '.' : ' De ti no quedó obra ni ley.'));
    else P.push('La crónica sigue abierta en ' + aC(M.anio) + ', estación ' + (M.paso + 1) + ' de 12. Aún no se sabe qué quedará de ti.');
    const dv = [];
    for (let i = 0; i < D.CALENDARIO.length && i <= M.paso; i++) { const c = D.CALENDARIO[i]; dv.push({ anio: c.anio, fecha: aC(c.anio), texto: c.deVerdad.texto, fuente: c.deVerdad.fuente }); }
    if (fa || M.paso >= D.CALENDARIO.length) dv.push({ anio: D.CIERRE.anio, fecha: aC(D.CIERRE.anio), texto: D.CIERRE.deVerdad.texto, fuente: D.CIERRE.deVerdad.fuente });
    const ids = new Set(idsGob);
    const personajes = M.personas.filter(p => p.apariciones > 0 || ids.has(p.id)).map(p => ({ nombre: p.nombre, real: !!p.real, etiqueta: p.etiqueta, fuente: p.fuente, apariciones: p.apariciones }));
    return { titulo: 'Crónica de Atenas, 594–' + (fa ? '479' : Math.abs(hoy)) + ' a.C.', clase: caso, id: f ? f.id : null, trama: trama(M), parrafos: P, deVerdad: dv, legado: fa ? f.legado : legadoCurso(M), rozados: fa ? f.rozados : [], personajes };
  }
  // Lo que queda de ti si no hay final: una frase con lo que hiciste, o ''.
  function legadoCurso(M) {
    const a = [], l = enPie(M).length;
    if (l) a.push(l === 1 ? 'una ley' : l + ' leyes'); if (M.obras.length) a.push(M.obras.length === 1 ? 'una obra' : M.obras.length + ' obras'); if (M.rutas.length) a.push(M.rutas.length === 1 ? 'una ruta' : M.rutas.length + ' rutas'); if (M.colonias.length) a.push(M.colonias.length === 1 ? 'una colonia' : M.colonias.length + ' colonias'); if (M.islas.length) a.push(M.islas.length === 1 ? 'una isla aliada' : M.islas.length + ' islas aliadas');
    return unir(a);
  }

  const API = { salidasDilemas, mejorArg: (M, id) => mejorArg(M, D.LEYES.find(l => l.id === id)), finalDe, cronica, amenazas, nueva, acciones, jugar, cerrar, repetir, resumen, firma, edad, foto2, dif, datos: D };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.POLITEIA_MOTOR = API;
})(typeof self !== 'undefined' ? self : this);
