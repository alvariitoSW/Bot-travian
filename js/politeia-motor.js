/* AQVILA — PN1 Politeia, motor nuevo: tiempo, vida, sucesión y crisis. Lógica pura (corre en Node), sin pantalla.
   Estado M: solo datos JSON (se guarda con JSON.stringify en cualquier momento). Azar con semilla en M.rng (mulberry32). Ver gobierno/specs/PL10-PN1.md.
   Provisional: rentas, costes y efectos viven en politeia-motor-datos.js; aquí solo las probabilidades de salud (según la especificación)
   y que el puerto solo cierra en invierno. */
(function (root) {
  'use strict';
  const D = (typeof module !== 'undefined' && module.exports) ? require('./politeia-motor-datos.js') : root.POLITEIA_MOTOR_DATOS;
  const BANDOS = ['llanura', 'costa', 'montana'];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function az(M) { M.rng = (M.rng + 0x6D2B79F5) | 0; let t = M.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const ent = (M, n) => Math.floor(az(M) * n);
  const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const nota = (M, tipo, texto, quien) => M.cronica.push({ anio: M.anio, estacion: M.estacion, tipo, texto, quien: quien || null });
  const pers = (M, id) => M.personas.find(p => p.id === id);
  const vive = (M, p) => p.murio == null && p.nacio <= M.anio;
  const edadDe = (M, p) => (p.murio != null ? p.murio : M.anio) - p.nacio;
  function edad(M, id) { const p = pers(M, id); return p ? edadDe(M, p) : 0; }
  const casaViva = M => M.personas.filter(p => p.casa === M.casa && vive(M, p));

  function nueva(o) {
    o = o || {};
    const M = { v: 1, rng: (o.semilla == null ? 1 : o.semilla) | 0, epoca: 'atenas-594-479', paso: 0, anio: D.CALENDARIO[0].anio, estacion: D.CALENDARIO[0].estacion, ratos: 4,
      ciudad: { grano: 50, plata: 40, concordia: 60, piedad: 50 }, bandos: {}, personas: [], gobernante: 'solon', casa: 'codro', crisis: [], hilos: [], cronica: [], fin: null, foto: null,
      cuenta: { llamadas: 0, estaciones: 0, muertesGob: 0, retiros: 0, sucesiones: 0, repeticiones: 0, susto: false, derrotas: {} }, sig: 1, bajo: { llanura: 0, costa: 0, montana: 0 }, negativos: 0, aviso: false };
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
    nota(M, 'epoca', c.linea);
    if (c.crisis) { const o = Array.isArray(c.crisis) ? c.crisis[ent(M, c.crisis.length)] : c.crisis; poner(M, o.tipo, o.nivel); }
    for (let k = 0; k < D.EXTRA.n; k++) if (M.paso > 0 && M.paso < D.CALENDARIO.length - 1 && az(M) < D.EXTRA.prob) poner(M, D.EXTRA.tipos[ent(M, D.EXTRA.tipos.length)], 1 + (az(M) < D.EXTRA.alto ? 1 : 0));
    for (const h of M.hilos) {
      const def = D.HILOS.find(x => x.id === h.id), et = def.etapas[h.paso];
      if (!et || M.paso < et.paso) continue;
      const p = pers(M, def.persona), v = p && vive(M, p);
      nota(M, 'hilo', v ? et.texto : (et.siMuerto || et.texto), def.persona);
      if (p) p.apariciones++;
      h.paso++; h.espera = 0;
    }
    M.foto = null; M.foto = JSON.stringify(M);
  }

  function poner(M, tipo, nivel) {
    let c = M.crisis.find(x => x.tipo === tipo);
    if (c) { if (nivel > c.nivel) { c.nivel = nivel; c.desde = M.paso; c.atend = false; } } else { c = { tipo, nivel, aviso: false, desde: M.paso, atend: false }; M.crisis.push(c); }
    if (c.nivel >= 3 && !c.aviso) { c.aviso = true; nota(M, 'aviso', D.TEXTOS.aviso3[tipo]); }
  }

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
    if (req === 'retirar') return edadDe(M, g) >= 50 && !!listo(M, g);
    return true;
  }
  function listo(M, g) { return casaViva(M).filter(p => p.id !== g.id && edadDe(M, p) >= 20 && p.hechos.length >= 2).sort((a, b) => a.nacio - b.nacio)[0]; }
  function paga(M, c) { return (!(c.plata > 0) || M.ciudad.plata >= c.plata) && (!(c.grano > 0) || M.ciudad.grano >= c.grano); }
  function acciones(M) {
    if (M.fin) return [];
    const a = [], inv = M.estacion === 'invierno';
    const add = x => { if (!(x.lugar === 'puerto' && inv) && paga(M, x.coste)) a.push({ id: x.id, lugar: x.lugar, texto: x.texto, coste: x.coste }); };
    for (const c of M.crisis) for (const k of ['a', 'b']) { const d = D.CRISIS[c.tipo][k]; add({ id: 'atender_' + k + ':' + c.tipo, lugar: d.lugar, texto: d.texto + ' (' + D.CRISIS[c.tipo].nombre.toLowerCase() + ', nivel ' + c.nivel + ')', coste: d.coste }); }
    for (const x of D.ACCIONES) if (!x.req || cumple(M, x.req)) add(x);
    a.push({ id: D.CERRAR.id, lugar: D.CERRAR.lugar, texto: D.CERRAR.texto, coste: {} });
    return a;
  }

  function aplica(M, ef) {
    for (const k in (ef.ciudad || {})) M.ciudad[k] = clamp(M.ciudad[k] + ef.ciudad[k], k === 'plata' ? -999 : 0, k === 'plata' ? 99999 : (k === 'grano' ? 200 : 100));
    for (const b in (ef.bandos || {})) M.bandos[b].apoyo = clamp(M.bandos[b].apoyo + ef.bandos[b], 0, 100);
  }

  function jugar(M, id) {
    if (M.fin) return M;
    const x = acciones(M).find(a => a.id === id);
    if (!x) return M;
    M.cuenta.llamadas++;
    if (id === 'cerrar') return cerrar(M);
    const co = x.coste || {}; M.ciudad.plata -= co.plata || 0; M.ciudad.grano -= co.grano || 0;
    const g = pers(M, M.gobernante), fam = casaViva(M).filter(p => p.id !== g.id);
    if (id.startsWith('atender_')) {
      const [k, tipo] = id.slice(8).split(':'), c = M.crisis.find(y => y.tipo === tipo);
      aplica(M, D.CRISIS[tipo][k].ef);
      c.nivel--; c.atend = true;
      if (c.nivel <= 0) { M.crisis.splice(M.crisis.indexOf(c), 1); nota(M, 'crisis', fmt(D.TEXTOS.resuelta, { tipo: D.CRISIS[tipo].nombre.toLowerCase() })); }
    } else if (id === 'boda') {
      const h = crear(M, { nombre: nombreNuevo(M), nacio: M.anio, casa: M.casa, hechos: ['casado'], preparado: 1 });
      nota(M, 'casa', 'Concertada la boda, nace ' + h.nombre + ' en tu casa.', h.id);
    } else if (id === 'educar') {
      const h = fam.find(p => edadDe(M, p) >= 6 && !p.hechos.includes('educado')); h.hechos.push('educado'); h.preparado = h.hechos.length;
    } else if (id === 'presentar') {
      const h = fam.find(p => edadDe(M, p) >= 18 && !p.hechos.includes('presentado')); h.hechos.push('presentado'); h.preparado = h.hechos.length;
    } else if (id === 'retirar') {
      const h = listo(M, g); M.cuenta.retiros++; nota(M, 'sucesion', fmt(D.TEXTOS.retiro, { nombre: g.nombre }), g.id); gobernar(M, h);
    } else if (id === 'salud') {
      if (az(M) < 0.6) { g.enfermo = false; nota(M, 'salud', fmt(D.TEXTOS.cura, { nombre: g.nombre }), g.id); }
      aplica(M, D.ACCIONES.find(y => y.id === id).ef);
    } else aplica(M, D.ACCIONES.find(y => y.id === id).ef);
    if (!M.fin && --M.ratos <= 0) cerrar(M);
    return M;
  }

  function derrota(M, id) {
    const d = D.TEXTOS.derrota[id];
    M.fin = { clase: 'derrota', id, texto: d.texto, anio: M.anio };
    M.cuenta.derrotas[id] = (M.cuenta.derrotas[id] || 0) + 1;
    nota(M, 'derrota', d.nombre + '. ' + d.texto);
  }

  function gobernar(M, p) {
    M.gobernante = p.id; M.casa = p.casa; M.aviso = false; p.apariciones++; M.cuenta.sucesiones++;
    nota(M, 'sucesion', fmt(D.TEXTOS.sucesion, { nombre: p.nombre }), p.id);
  }

  // Sucesión: heredero preparado, si no jefe del bando que más te apoya (≥ 50), si no extinción.
  function sucede(M, g) {
    const h = listo(M, g);
    if (h) return gobernar(M, h);
    const orden = BANDOS.slice().sort((a, b) => M.bandos[b].apoyo - M.bandos[a].apoyo), b = orden[0];
    if (M.bandos[b].apoyo < 50) return derrota(M, 'd11');
    let j = pers(M, M.bandos[b].jefe);
    if (!j || !vive(M, j) || edadDe(M, j) < 20) j = M.personas.find(p => p.real && p.bando === b && vive(M, p) && edadDe(M, p) >= 20 && p.id !== g.id);
    if (!j) { j = crear(M, { nombre: nombreNuevo(M), nacio: M.anio - 30 - ent(M, 15), casa: D.CASAS_INV[ent(M, D.CASAS_INV.length)], bando: b }); }
    M.bandos[b].jefe = j.id;
    gobernar(M, j);
  }

  // Salto de años: envejecer, enfermar y morir; jefes de bando nuevos; sucesión.
  function salto(M, dest) {
    const n = dest - M.anio, anios = [];
    if (n >= 1) for (let y = M.anio + 1; y <= dest; y++) anios.push(y); else anios.push(M.anio);
    const peste = M.crisis.some(c => c.tipo === 'peste') ? 2 : 1, g0 = M.gobernante;
    for (const y of anios) for (const p of M.personas) {
      if (p.murio != null || p.nacio > y) continue;
      const e = y - p.nacio, sobre = Math.max(0, e - 60), real = p.real && p.muerteHist != null && p.id !== g0;
      const muere = () => { p.murio = real ? p.muerteHist : y; p.enfermo = false; M.anio = y; if (p.real || p.casa === M.casa || p.id === g0) nota(M, 'muerte', fmt(D.TEXTOS.muerte, { nombre: p.nombre, edad: e }), p.id); if (p.id === g0) M.cuenta.muertesGob++; };
      if (real) { if (y >= p.muerteHist) muere(); continue; }
      if (p.enfermo) { if (az(M) < (0.12 + 0.01 * sobre) * peste) muere(); else if (az(M) < 0.25) p.enfermo = false; }
      else { if (e >= 60 && az(M) < (0.03 + 0.012 * sobre) * peste) { p.enfermo = true; if (p.id === g0) nota(M, 'salud', fmt(D.TEXTOS.enferma, { nombre: p.nombre }), p.id); } else if (az(M) < 0.004 * peste) muere(); }
    }
    M.anio = dest >= M.anio ? dest : M.anio;
    if (n >= 1) nota(M, 'salto', fmt(D.TEXTOS.salto, { n }));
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

  // Resuelve la estación y salta a la siguiente.
  function cerrar(M) {
    if (M.fin) return M;
    const es = D.ESTACION[M.estacion], cu = M.ciudad;
    M.cuenta.estaciones++;
    cu.plata += es.plata; cu.grano = clamp(cu.grano + es.grano, 0, 200);
    if (es.mala && az(M) < es.mala) { cu.grano = clamp(cu.grano + es.malaGrano, 0, 200); nota(M, 'cosecha', 'La cosecha sale mala.'); }
    for (const c of M.crisis) if (c.tipo === 'guerra' || c.tipo === 'deudas') cu.plata -= 3 * c.nivel;
    // Crisis sin atender suben; nivel 3 sin atender = derrota (nunca en la estación en que aparece).
    for (const c of M.crisis.slice()) {
      if (c.desde === M.paso || c.atend) continue;
      if (c.nivel >= 3) { const d = D.CRISIS[c.tipo].derrota; return derrota(M, c.tipo === 'revuelta' && cu.concordia < 25 ? 'd4' : d), M; }
      c.nivel++; if (c.nivel === 3) M.cuenta.susto = true; if (c.nivel === 3 && !c.aviso) { c.aviso = true; nota(M, 'aviso', D.TEXTOS.aviso3[c.tipo]); }
    }
    for (const c of M.crisis) c.atend = false;
    if (cu.grano < 25) poner(M, 'hambre', 1); else if (cu.grano >= 50) { const h = M.crisis.find(c => c.tipo === 'hambre'); if (h) M.crisis.splice(M.crisis.indexOf(h), 1); }
    cu.piedad = clamp(cu.piedad - D.DERIVA.piedad, 0, 100);
    if (cu.piedad < 30 && az(M) < 0.1) poner(M, 'peste', 1);
    // Bandos y concordia.
    let bajos = 0;
    for (const b of BANDOS) { const a = M.bandos[b].apoyo; if (a < 30) bajos++; M.bajo[b] = a < 10 ? M.bajo[b] + 1 : 0; }
    cu.concordia = clamp(cu.concordia + (bajos >= 2 ? D.DERIVA.concordiaMal : D.DERIVA.concordiaBien), 0, 100);
    if (BANDOS.some(b => M.bajo[b] >= 2)) return derrota(M, 'd2'), M;
    M.negativos = cu.plata < 0 ? M.negativos + 1 : 0;
    if (M.negativos >= 2) return derrota(M, 'd7'), M;
    // Aviso de sucesión.
    const g = pers(M, M.gobernante);
    if (edadDe(M, g) >= 60 && !listo(M, g) && !M.aviso) { M.aviso = true; nota(M, 'aviso', D.TEXTOS.avisoSucesion, g.id); }
    // Siguiente paso del calendario.
    const sig = M.paso + 1, ultimo = sig >= D.CALENDARIO.length;
    salto(M, ultimo ? D.CIERRE.anio : D.CALENDARIO[sig].anio);
    if (M.fin) return M;
    M.paso = sig;
    if (ultimo) { nota(M, 'epoca', D.CIERRE.linea); M.fin = { clase: 'final', id: 'ciudad_libre', texto: D.TEXTOS.final.ciudad_libre, anio: M.anio }; return M; }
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

  function resumen(M) {
    const g = pers(M, M.gobernante);
    return { anio: M.anio, estacion: M.estacion, ratos: M.ratos, paso: M.paso, gobernante: g.nombre, edad: edadDe(M, g), enfermo: g.enfermo, casa: M.casa, ciudad: Object.assign({}, M.ciudad),
      bandos: BANDOS.map(b => ({ id: b, apoyo: M.bandos[b].apoyo })), crisis: M.crisis.map(c => ({ tipo: c.tipo, nivel: c.nivel })), fin: M.fin };
  }

  function firma(M) {
    const s = JSON.stringify(Object.assign({}, M, { foto: null })); let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  const API = { nueva, acciones, jugar, cerrar, repetir, resumen, firma, edad, datos: D };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.POLITEIA_MOTOR = API;
})(typeof self !== 'undefined' ? self : this);
