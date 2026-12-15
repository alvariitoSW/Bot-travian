/* AQVILA — asesor: lecciones cortas de MECÁNICAS del juego, una cada vez, sin repetir y sin molestar al colocar.
   Historia (11/12): los consejos de tono los dice Filón, tu secretario, un liberto griego que te llama «patrono» (los libertos llamaban así a su antiguo amo).
   Filón es inventado: licencia de juego. Los avisos de mecánica (ataques, obras) siguen sin voz, para que se lean rápido.
   Lógica pura (corre en Node). ui.js arma el contexto y pinta; aquí solo se decide cuál toca. */
(function (root) {
  'use strict';
  const LECCIONES = [
    { id: 'hierro', texto: 'Hoplitas y peltastas piden hierro: levanta un mercado y cómpralo allí.', cuando: c => !!c.hierroPolis },   // PN3e: en la polis sin veta, la primera lección
    { id: 'cifra', texto: 'La cifra grande dice cuánto mejora tu ciudad si colocas ahí: busca la mayor.', cuando: c => !!c.cifra },
    { id: 'cuotas', texto: 'Obras y tropas se pagan enteras al ordenarlas: si no alcanza, no se puede.', cuando: c => !!c.cuotas },
    { id: 'riesgo', texto: 'Un riesgo se apaga al construir lo que lo remedia: Construir lo resalta.', cuando: c => !!c.riesgo },
    { id: 'barrio', texto: 'Un barrio sube de nivel si recibe agua, grano y cobijo: no le dejes sin nada.', cuando: c => !!c.barrioSube },
    { id: 'almacen', texto: 'Lo que no cabe en el almacén se pierde al pasar la estación: amplíalo.', cuando: c => !!c.almacenLleno },
    { id: 'arrabal', texto: 'Filón: «Lo de fuera de la muralla arde y se inunda antes: levanta muralla»', cuando: c => !!c.arrabal },
    { id: 'turno', texto: 'Filón: «El tiempo solo corre al pulsar Pasar estación, patrono: piénsalo»', cuando: c => (c.turnos || 0) >= 1 }
  ];
  /* R4: avisos de UNA frase (≤ 80 caracteres, una acción). ui.js y game.js los arman con estas funciones; test/avisos.test.mjs los recorre.
     Si hay dos avisos a la vez, sale el más urgente: PRIORIDAD (de más a menos). */
  const PRIORIDAD = ['ataque', 'riesgo', 'arrabal', 'almacen', 'hambre', 'tope', 'barrio', 'obra', 'consejo'];
  const mes1 = m => { const n = Math.max(1, Math.ceil((m || 0) / 3 - 1e-9)); return n + (n === 1 ? ' estación' : ' estaciones'); };   // ES20: recibe meses, dice estaciones
  const TEXTOS = {
    obras: (nom, mas, tiempo) => 'En obras: ' + nom + (mas ? ' y ' + mas + ' más' : '') + ', faltan ' + tiempo + '.',
    sinRecursos: () => 'Filón: «No hay con qué pagar más obras, patrono, esperemos la carga»',
    almacen: (res, pct, hay) => ({ materiales: 'Tus materiales llegan', denarios: 'Tus denarios llegan' }[res] || 'Tu ' + res + ' llega') + ' al ' + pct + ' %: coloca ' + (hay ? 'otro almacén.' : 'un almacén.'),
    granero: () => 'Falta un granero: sin él hay hambre en invierno.',
    tope: () => 'Filón: «No cabe un alma más, patrono: pon una obra que abra calle»',
    barrio: (baja, nivel, falta) => (baja ? 'Para seguir siendo ' : 'Para ser ') + nivel + ' falta ' + falta + '.',
    mejora: (mej, nombre) => (mej ? 'Mejora a ' : 'Coloca: ') + nombre + ': ya tienes los recursos.',
    arrabal: (n, piedra) => 'Tu arrabal tiene ' + n + ' casas sin muralla' + (piedra ? ' de piedra' : '') + ': levántala.',
    tranquila: () => 'Filón: «Ni un mensajero en tres meses, patrono: buen momento para obras»',
    constructores: () => 'Pon a trabajar a los constructores.',
    refuerza: ciudad => 'Refuerza ' + ciudad + ' antes de que acabe la estación.',
    llega: (fac, n, ciudad) => fac + ' (' + n + ' hombres) llega a ' + ciudad + ' al acabar esta estación.',
    colonos: lugar => 'Los colonos han llegado a ' + lugar + ': funda la colonia.',
    seAcaba: (grano, meses) => (grano ? 'El grano' : 'Los denarios') + ' se acaban en ' + mes1(meses) + '.',
    sinObras: (lista, mas) => 'Sin obras en cola: ' + lista + (mas ? '…' : '') + '.',
    llenoAlm: lista => 'Almacén lleno (' + lista + '): gasta lo que sobra.',
    favor: () => 'Filón: «El Senado te mira mal, patrono: ni tratados ni levas extra»',
    mision: (nom, quedan, falta) => nom + ' (' + mes1(quedan) + '): ' + falta.replace(/\.$/, '') + '.',
    perdido: lista => 'Perdido por almacén lleno: ' + lista + '.',
    cierre: (nom, sobra, cabe, per, completo) => nom + ': sobran ' + sobra + ', caben ' + cabe + ', se perderán ' + per + (completo ? ' si no lo gastas.' : '.'),
    turno: (partes, grave) => 'Estación: ' + partes + ' (mira la Crónica).',
    obraHecha: (ciudad, txt) => 'Obra terminada en ' + ciudad + ': ' + txt + '.',
    tropaLista: (ciudad, n, unidad) => 'Tropa lista en ' + ciudad + ': ' + n + ' ' + unidad + '.',
    ataque: (fac, ciudad) => 'Ataque: ' + fac + ' marcha sobre ' + ciudad + '.',
    misionOk: nom => 'Misión cumplida: ' + nom + '.',
    misionMal: nom => 'Misión fallida: ' + nom + '.',
    crecida: n => 'Crecida: el río puede llevarse ' + n + (n === 1 ? ' construcción' : ' construcciones') + ': no edifiques en la zona azul.',
    fuego: n => 'Riesgo de incendio en ' + n + (n === 1 ? ' casa' : ' casas') + ': pon una fuente cerca.',
    hambre: ya => ya ? 'Filón: «Este invierno hay hambre, patrono: pon un granero para el próximo»' : 'Filón: «Sin granero pasaremos hambre, patrono: ponlo antes de diciembre»'
  };
  /* siguiente(ajustes, ctx) -> lección o null. No escribe nada. */
  function siguiente(a, ctx) {
    if (!a || a.asesor === false) return null;
    ctx = ctx || {}; if (ctx.colocando) return null;
    const vistos = Array.isArray(a.vistos) ? a.vistos : [];
    const mes = ctx.mes || 0, ahora = ctx.ahora || 0;
    if (a.asesorMes != null && a.asesorMs != null && mes - a.asesorMes < 3 && ahora - a.asesorMs < 60000) return null;
    for (const l of LECCIONES) if (!vistos.includes(l.id) && l.cuando(ctx)) return l;
    return null;
  }
  function marcar(a, id, ctx) {
    if (!a) return; ctx = ctx || {};
    if (!Array.isArray(a.vistos)) a.vistos = [];
    if (!a.vistos.includes(id)) a.vistos.push(id);
    a.asesorMes = ctx.mes || 0; a.asesorMs = ctx.ahora || 0;
  }
  function repetir(a) { if (!a) return; a.vistos = []; delete a.asesorMes; delete a.asesorMs; }
  const ASESOR = { LECCIONES, TEXTOS, PRIORIDAD, siguiente, marcar, repetir };
  root.ASESOR = ASESOR;
  if (typeof module !== 'undefined' && module.exports) module.exports = ASESOR;
})(typeof globalThis !== 'undefined' ? globalThis : this);
