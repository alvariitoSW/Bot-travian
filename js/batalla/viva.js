/* AQVILA · VIVA-2 · «Una batalla de verdad»: una batalla entera de la arenga al veredicto, gobernada por el motor único (motor.js), sin guion.
   Sin pantalla: corre en Node y en el navegador. Determinista: todo el azar sale de la semilla.
   QUÉ ES: dos bloques de hoplitas (8 de frente × 8 de fondo cada uno). Tú mandas al de abajo (bando 'a'); Argos (bando 'b') lo manda una IA sencilla.
   LA BATALLA VA A OLEADAS: cada columna lleva su ALIENTO (0–1). Empujar lo gasta y aguantar lo recupera; el ímpetu de cada columna (su
   `kViva`, que el motor multiplica a su fuerza de empuje) sale de la orden en curso y de su aliento. Como las columnas son independientes y las
   une un muelle, la línea gana y pierde suelo a oleadas y se comba por donde está más cansada o es más débil.
   LAS TRES ÓRDENES (y su precio):
     «¡Avanzad!»  marcha: empuje normal. Sin ninguna orden tu bloque NO se mueve (por eso el que no toca nada pierde).
     «¡Empujad!»  oleada fuerte unos segundos: gana suelo y gasta aliento; después jadean (empujan menos).
     «¡Aguantad!» no gana suelo, recupera aliento y aguanta mejor la oleada rival.
   ARGOS: sale a marchar, empuja a oleadas (sus tiempos, su fuerza y su ala débil salen de la semilla), se cansa, descansa y vuelve.
   FIN: cuando un bloque rompe (motor: 'rompe'); el veredicto sale VIVA.finTras s después, para que se vea huir.
   API
     const V = crearBatallaViva({ semilla, bot: 'sensato' | 'pasivo' | null })
     V.B                 el motor (V.B.hombres, V.B.bloques, V.B.tu …: la escena lo pinta igual que el del muro)
     V.paso(dt) → eventos   los del motor ('arma','golpe','cae','herido','relevo','rompe','huye','tu'…) más los de la batalla:
                            'choque', 'orden', 'oleada', 'comba', 'crisis', 'hueco', 'fase'. Los visibles también van a V.diario.
     V.orden('avanzad'|'empujad'|'aguantad') → evento { tipo:'orden', nombre, texto, respuesta, t, ok }   (el diario ya lo tiene; paso() no lo repite)
     V.diario[]          { t, tipo: 'choque'|'orden'|'oleada'|'comba'|'cae'|'hueco'|'parada'|'rompe'|'huye'|'veredicto', bando?, lado?, cuadro? ... }
                         cuadro: true = a la vista del jugador (las seis columnas de su derecha y el rival que tiene delante)
     V.fase              'arenga' | 'marcha' | 'lucha' | 'huida' | 'fin'
     V.veredicto         null hasta el fin; luego { gana:'a'|'b', caidosA, caidosB, suelo (m ganados por 'a' desde el choque), t, texto, causa? (VIVA-4: solo en derrota) }
     V.estado()          para el marcador: { t, fase, tChoque, frente, a:{ modo, aliento, alientoCol[] }, b:{ ... } }
   VIVA-7 · RITMO: del choque a la rotura hay cuatro tramos (V.ritmo, de la semilla): calma → presion → crisis → remate. Diario: { tipo:'tramo', nombre, t } en cada cambio;
     { tipo:'crisis', fase:'inicio', bando, lado, inicio } al empezar y { tipo:'crisisFin', bando, lado, inicio, dur, cede (m que cedió el ala), superada } al acabar.
   V.estado() añade: tramo ('calma'|'presion'|'crisis'|'remate'|null), tTramo (s desde que empezó), vFrente (m/s, + = ganas), crisis { activa, lado, fuerza 0–1, cede (m), reaccionas }.
   Las cifras son licencia de juego (VIVA). Fuente del ritmo: Tucídides 5.70–72 (la falange argiva «se apoya» y cede por un ala); Jenofonte,
   Helénicas 4.3.19 (empujan, luchan, matan y mueren); Heródoto 9.62 (el empuje, ōthismos). */
import { crearBatalla } from './motor.js';
import { crearAzar } from '../combate.js';

export const VIVA = {
  za: 36, zb: -36,                 /* z de cada bloque al empezar (m): con «¡Avanzad!» al segundo ~8, el choque llega hacia 0:35–0:45 */
  arenga: 6,                       /* s de arenga: la escena habla, aún no se marcha */
  argosSale: 7,                    /* s en que Argos echa a andar */
  finTras: 7,                      /* s desde la rotura hasta el veredicto (se ve huir) */
  empuja: { dura: 5.5, entra: 0.5, sale: 0.9, K: 1.7 },   /* ¡Empujad!: ímpetu máximo, y lo que tarda en subir y en bajar (s) */
  jadeo: { dura: 10, k: 0.85 },     /* tras empujar: s que jadean y su ímpetu (VIVA-4, CA19: 8–15 s empujando menos; se oye jadear) */
  /* VIVA-4 · «TU VOZ MUEVE HOMBRES» (CA18): lo que tarda cada parte de la respuesta a una orden, en s desde el toque. La escena lo cumple tal cual.
     voz: el capitán la dice · hou: el muro contesta · ola0 + porFila·k: la fila k contada desde ATRÁS empieza su gesto (alza el escudo y se vence
     adelante), que llega a su punto alto en `pico` s · texto: lo que dura escrita abajo */
  orden: { voz: 0, hou: 0.5, ola0: 0.2, porFila: 0.08, pico: 0.18, texto: 1.9 },
  /* CA20: la arenga del capitán al empezar: UNA frase (voz grabada viva-arenga, 2,8 s), y el muro contesta con un grito seco y alza los escudos */
  arengaFrase: { texto: '¡Hombro con hombro! ¡Tu escudo guarda al de tu izquierda!', voz: 'viva-arenga', t0: 0.4, dura: 3.0, grito: 3.5 },
  descansa: { k: 0.95 },           /* Argos descansa */
  aguanta: { sigue: 0.7, tope: 1.5 },   /* ¡Aguantad!: iguala (×0,93) el ímpetu del rival que tiene delante, sin pasar de tope */
  /* aliento por segundo (0–1): gasto al empujar trabado, recuperación al aguantar o al descansar */
  gasta: { marcha: 0.012, empuja: 0.15, libre: -0.03 },
  gana: { aguanta: 0.08, jadea: 0.015, descansa: 0.07 },
  piso: 0.6,                      /* el ímpetu va de piso (sin aliento) a 1 (aliento lleno): k = piso + (1 − piso) · aliento */
  /* Argos (cada cifra se sortea con la semilla, entre estos límites) */
  argos: { sale: [3.5, 10], paso: [0.75, 1.3], marcha: [1, 4], dura: [4.2, 6.4], K: [2.0, 2.4], descanso: [4, 7], alaDebil: [0.74, 0.86], alaGasta: 1.4, onda: 0.18,
    cansa: 0.5, cansaT: [100, 175], agarra: 0.09, ruina: 0.4, ruinaT: 90 },   /* Argos se desgasta con la lucha: tras cansaT s de choque (de la semilla) empuja un 40 % menos, y se agarra al suelo: +6 % por metro perdido (la batalla ni se acaba pronto ni se eterniza) */
  comba: { arma: 0.8, desarma: 0.45 },   /* m de un ala por detrás de la otra para que cuente como comba (y deje de contar) */
  oleada: { m: 0.5, s: 4 },        /* oleada: la línea se mueve ≥ 0,5 m en ≤ 4 s */
  /* LA CRISIS (VIVA-2, arreglo): cuando la moral de un bando baja de `moral`, su ala débil cede de verdad (ímpetu ×ala, ×alaAguanta si aguanta) y
     su muro se ablanda (muelle) durante al menos `min` s antes de poder romper (su moral no baja de `suelo` mientras tanto): la rotura se ve venir.
     Si la moral vuelve por encima de `fin` (pasado `min`), la crisis se acaba. Diario: { tipo:'crisis', bando, lado } */
  crisis: { moral: 0.45, fin: 0.5, min: 14, minB: 10, suelo: 0.27, ala: 0.22, alaAguanta: 0.85, fuerte: 1.35, muelle: 0.05, duro: [2.5, 5, 3] },   /* VIVA-4: el muelle blando se endurece con la comba: de `muelle` con ≤ 2,5 m de comba a 3 con ≥ 5 m (la línea se comba, no se parte en dos) */        /* oleada: la línea se mueve ≥ 0,5 m en ≤ 4 s */
  /* VIVA-7 · EL ARCO DEL RITMO: del choque a la rotura, cuatro tramos (duraciones de la semilla, en s). CALMA: Argos tantea (empuje flojo, pausas largas). PRESIÓN: oleadas largas
     de Argos (K alto, 5–7,5 s) con pausas. CRISIS (tu bando, siempre): un ala tuya cede de verdad ante un embate de Argos; si reaccionas (¡Aguantad!/¡Empujad!) la superas
     y llega el REMATE (la voluntad de Argos se hunde y rompe); si no, a los `reacciona` s te hunde (tu moral baja) y rompes tú. Licencia de juego: el guion del tramo es un director, no historia. */
  ritmo: { calma: [14, 22], presion: [28, 54], crisis: [14, 14], kCalma: [0.85, 1.0], durCalma: [1.8, 2.8], pausaCalma: [3, 6], kPres: [2.7, 3.2], durPres: [5.5, 7.5], pausaPres: [2.5, 4.5],
    embate: 2.0, sinReaccion: 25, durEmbate: 6, reacciona: 7, cae: 0.8, caeT: 8, remate: { ruina: 0.8, espera: 1, sube: 9 } },
  /* VIVA-6 · LA SIEGA (licencia de juego): el ritmo lleva una cuenta de muertos que la batalla «debe» por tramo (`cada[tramo]` s por caído, de los dos bandos; pA: la parte
     tuya; en tu crisis sin haber dado ninguna orden, `pasivo` y el ritmo ×`kPasivo`). Si el motor no los ha dado por sí solo, un hombre de primera fila del bando que va más corto recibe la lanzada del rival
     que tiene delante (B.forzar.lanzada: se ve armar → golpe → cae). El primero cae a `primera` s del choque; entre lanzadas, al menos `hueco` s. No siega a un bando con la moral
     a menos de `respeta` de su crisis (salvo en su crisis, o a Argos en el remate): pone cuerpos, no decide quién gana. En tu crisis, alaCede
     (0–1) es cuánto prefiere el ala que cede: 0 = caen en la que se agarra (los cuerpos en el ala que cede frenaban el embate y el ala no cedía).
     Fuente: Jenofonte, Helénicas 4.3.19 («empujan, luchan, matan y mueren»). */
  siega: { primera: [2.5, 5], hueco: 1.5, cada: { calma: 9, presion: 5.5, embate: 3.5, crisis: 4, remate: 3 }, pA: { calma: 0.5, presion: 0.5, embate: 0.85, crisis: 0.75, remate: 0.2 }, pAguanta: 0.45, pasivo: 0.7, kPasivo: 2, respeta: 0.2, alaCede: 0 },
  bot: { avanza: 8, reaccion: 0.7, pausa: 3.5, listo: 0.7 },   /* el jugador simulado: segundo en que toca «¡Avanzad!», lo que tarda en ver a Argos y pausa entre órdenes (s) */
  /* ING1 · LA MORAL TIENE MOTIVOS (P-ING1, versión mínima; idea leída en Rome II, cifras nuestras, elegidas jugando: licencia de juego).
     Tres motivos con nombre restan moral a un bando; cada uno queda en el diario ({ tipo:'motivo', motivo, bando, resta, moral, lado, sonido… }) y la escena
     lo hace sonar (sonido.grupo del banco) y, el primero, encoger a los vecinos:
       vecino  «cae el de al lado»: un caído con vecinos vivos a ≤ `radio` m (resta × vecinos/2, hasta 1);
       flanco  «te pillan el flanco»: tu ala se queda atrás (la comba por tu lado); al armarse y, mientras dura, cada `cada` s otra vez (`otra`);
       huyen   «huyen los tuyos cerca»: con la moral bajo `moral`, uno de la última fila echa a correr cada `cada` s (los demás lo ven: resta).
     Lo restado se va olvidando (`vuelve` por s; ×`calma` si aguantan o descansan) y no pasa de `tope`. La crisis (E8) se abre cuando la moral cae
     bajo VIVA.crisis.moral por estos motivos; la rotura (E9), cuando sigue cayendo (el motor rompe bajo 0,2). El director del ritmo ya no abre la crisis:
     solo lanza los embates de Argos contra un ala (`embate`: cada cuánto lo repite si aún no hay crisis). */
  motivos: { vecino: { resta: 0.05, radio: 1.7, seguidos: 12, racha: 0.5, tope: 2.5, sonido: 'quejido', v: 0.5, tras: 0.35 }, flanco: { resta: 0.08, otra: 0.05, cada: 4, cede: 0.6, ventana: 3, dif: 1.0, sonido: 'grito', v: 0.6 },
    huyen: { resta: 0.06, moral: 0.36, cada: [2.5, 5], sonido: 'panico', v: 0.45 }, voz: { suma: 0.2, desde: 0.05, cada: 5 },
    vuelve: 0.01, calma: 1.6, tope: 0.6, embate: 4, seJuega: 0.62, ciego: 0.5 }
};
/* los nombres de los motivos (diario, causa de la moral en el motor) */
export const MOTIVOS = { vecino: 'cae el de al lado', flanco: 'te pillan el flanco', huyen: 'huyen los tuyos cerca' };
const TEXTO = { avanzad: '¡Avanzad!', empujad: '¡Empujad!', aguantad: '¡Aguantad!' };
const ORDENES = Object.keys(TEXTO);
const redondea = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
const lerp = (a, b, r) => a + (b - a) * r;
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

/* detector de oleadas en zigzag: una oleada es un movimiento de la línea ≥ m metros en ≤ s segundos; si sigue en el mismo sentido es la misma;
   un cambio de sentido de ≥ m metros es otra */
function detector(m, s) {
  const hist = []; let act = null;   /* act: { sig, E, tE, ini } */
  const f = function (t, F) {
    hist.push([t, F]); while (hist.length && t - hist[0][0] > s) hist.shift();
    if (!act) {
      let mn = 1e9, mx = -1e9; for (const [, f] of hist) { mn = Math.min(mn, f); mx = Math.max(mx, f); }
      if (F - mn >= m) { act = { sig: 1, E: F, tE: t, ini: mn }; return { sig: 1, m: F - mn }; }
      if (mx - F >= m) { act = { sig: -1, E: F, tE: t, ini: mx }; return { sig: -1, m: mx - F }; }
      return null;
    }
    if (act.sig * (F - act.E) > 0) { act.E = F; act.tE = t; if (f.o) f.o.total = redondea(Math.abs(F - act.ini)); return null; }   /* la oleada sigue: su recorrido entero (total) */
    if (act.sig * (act.E - F) >= m) { const sig = -act.sig, d = act.E - F; act = { sig, E: F, tE: t, ini: act.E }; hist.length = 0; hist.push([t, F]); return { sig, m: Math.abs(d) }; }
    if (t - act.tE > s - 1) { act = null; f.o = null; hist.length = 0; hist.push([t, F]); }
    return null;
  };
  return f;   /* f.o: el suceso de la oleada en curso (se le pone su recorrido entero, total) */
}

/* VIVA-4 · la causa de la derrota, en una línea, del diario: sin órdenes; empujar sin aliento; el ala que cedió (la primera crisis tuya); o el empuje de Argos */
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
export function causaDerrota(diario) {
  const ords = diario.filter(d => d.tipo === 'orden' && d.bando === 'a');
  if (!ords.length) return 'No mandaste avanzar: tu muro esperó quieto.';
  const cansados = ords.filter(d => d.nombre === 'empujad' && d.aliento != null && d.aliento < 0.45).length >= 2;
  /* ING1b (examen: «el cartel culpa a otra cosa»): manda lo que de verdad hundió tu moral al final: los motivos desde tu última crisis (o los últimos 30 s) */
  const fin = diario.length ? diario[diario.length - 1].t || 0 : 0, ult = [...diario].reverse().find(d => d.tipo === 'crisis' && d.bando === 'a');
  const desde = ult ? ult.t - 15 : fin - 30, mot = diario.filter(d => d.tipo === 'motivo' && d.bando === 'a' && d.resta > 0 && d.t >= desde);
  if (mot.length >= 3) {
    const n = k => mot.filter(d => d.motivo === k).length, lados = { izq: 0, der: 0 };
    for (const d of mot) if (d.lado && d.motivo !== 'huyen') lados[d.lado]++;
    const ala = lados.izq + lados.der ? ' en tu ala ' + (lados.izq >= lados.der ? 'izquierda' : 'derecha') : '';
    const partes = [[n('vecino'), c => 'cayeron ' + c + ' a tu lado'], [n('flanco'), c => 'te pillaron el flanco' + (c > 1 ? ' ' + c + ' veces' : '')], [n('huyen'), c => 'huyeron ' + c + ' de los tuyos']]
      .filter(p => p[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, 2).map(p => p[1](p[0]));
    const f = partes.join(' y ') + ala + '.';
    return f[0].toUpperCase() + f.slice(1) + (cansados ? ' Y empujaste sin aliento.' : '');
  }
  if (cansados) return 'Empujaste cansados: tu muro no tenía aliento.';
  const cri = diario.find(d => d.tipo === 'crisis' && d.bando === 'a');
  if (cri) return 'Tu ala ' + (cri.lado === 'izq' ? 'izquierda' : 'derecha') + ' cedió en el ' + mmss(cri.t) + '.';
  if (!ords.some(d => d.nombre === 'aguantad')) return 'Nunca mandaste aguantar: Argos te gastó.';
  return 'Argos empujó más y más tiempo que tu muro.';
}

export function crearBatallaViva({ semilla = 1, bot = null, tuCol = 7 } = {}) {   /* VIVA-4: tuCol, la columna de tu hombre (7, el extremo derecho; otra solo para grabar pruebas) */
  const mezcla = x => { let h = Math.imul((x >>> 0) + 0x9E3779B9, 0x85EBCA6B); h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); return (h ^ (h >>> 16)) >>> 0; };   /* semillas seguidas, caracteres muy distintos */
  const rnd = crearAzar(mezcla(semilla)); for (let i = 0; i < 6; i++) rnd();
  const gap = VIVA.za - VIVA.zb;
  const B = crearBatalla({ semilla, vivo: true, larga: true, bloques: [
    { id: 'a', bando: 'a', tropa: 'hoplita', frente: 8, filas: 8, x: 0, z: VIVA.za, yaw: 0 },
    { id: 'b', bando: 'b', tropa: 'hoplita', frente: 8, filas: 8, x: 0, z: VIVA.zb, yaw: Math.PI }], tu: { bloque: 'a', col: tuCol } });
  B.tu.auto = true;   /* su hombre lucha solo; la escena puede ponerlo a mano */
  const bA = B.bloque('a'), bB = B.bloque('b'), N = 8;
  const V = { B, semilla, bot, diario: [], fase: 'arenga', veredicto: null, gap };
  const rr = (r) => lerp(r[0], r[1], rnd());
  /* ARGOS: su carácter, de la semilla */
  const ar = { marcha: rr(VIVA.argos.marcha), dura: rr(VIVA.argos.dura), K: rr(VIVA.argos.K), descanso: rr(VIVA.argos.descanso), debil: rnd() < 0.5 ? 'izq' : 'der', fDebil: rr(VIVA.argos.alaDebil), cansaT: rr(VIVA.argos.cansaT), fase: 0 };
  ar.sale = rr(VIVA.argos.sale); ar.paso = rr(VIVA.argos.paso);   /* cuándo echa a andar y a qué paso: el choque cambia de segundo con la semilla */
  /* lado del mundo de una columna (el jugador mira hacia −z: su derecha es +x). El bloque 'b' mira al revés: su columna c está al lado contrario */
  const ladoCol = (s, c) => (s === 'a' ? c >= N / 2 : c < N / 2) ? 'der' : 'izq';
  const debilCol = c => ladoCol('b', c) === ar.debil && Math.abs(c - (ar.debil === 'der' ? 0 : N - 1)) < 3;   /* 3 columnas de su ala débil */
  const R0 = VIVA.ritmo, rt = { tramo: null, tTramo: null, ts: {}, hecha: false, reac: false, f0: 0, cede: 0, cedeMax: 0, tRem: null,   /* VIVA-7: el director del ritmo (todo de la semilla) */
    dC: rr(R0.calma), dP: rr(R0.presion), dCr: rr(R0.crisis), lado: rnd() < 0.5 ? 'izq' : 'der', kC: rr(R0.kCalma), dC2: rr(R0.durCalma), pC: rr(R0.pausaCalma), kP: rr(R0.kPres), dP2: rr(R0.durPres), pP: rr(R0.pausaPres) };
  V.ritmo = rt;
  V.argos = Object.assign({ debilCols: [...Array(N).keys()].filter(debilCol) }, ar);
  /* el estado de cada bando */
  const S = {
    a: { b: bA, modo: 'marcha', t0: 0, K: 1, aliento: Array(N).fill(1), kEf: Array(N).fill(1), ordenado: false },
    b: { b: bB, modo: 'marcha', t0: 0, K: 1, aliento: Array(N).fill(1), kEf: Array(N).fill(1), ordenado: true }
  };
  const med = L => L.reduce((x, y) => x + y, 0) / L.length;
  let tChoque = null, tRompe = null, rompeQuien = null, sueloRompe = 0, ultOrden = -99, ordenA = [], huecos = [];
  const detG = detector(VIVA.oleada.m, VIVA.oleada.s), detI = detector(VIVA.oleada.m, VIVA.oleada.s), detD = detector(VIVA.oleada.m, VIVA.oleada.s);
  const hAla = { a: [], b: [] };   /* ING1: el suelo del ala atrasada de cada bando en los últimos segundos (¿está cediendo?) */
  let combaAct = { a: false, b: false }; V.combaMax = { m: 0, bando: null, lado: null, t: 0 };
  let cuentaOleadas = 0, ultSentido = 0, sentidos = 0; V.oleadas = []; V.hondura = 0;

  const hF = []; let vF = 0;   /* el frente de los últimos ~1 s: su velocidad (m/s, + = ganas) */
  const modoDe = s => S[s].modo;
  const cuadroId = id => { const p = String(id).split(':'); if (p.length < 3) return false; const c = +p[2]; return p[0] === 'a' ? c >= 2 : c <= N - 3; };   /* el cuadro de la cámara del hombro: las seis columnas de la derecha del jugador y las que tienen enfrente */
  const anota = (e, cuadro) => { const o = Object.assign({}, e); if (cuadro != null) o.cuadro = !!cuadro; V.diario.push(o); return o; };
  const ponModo = (s, modo, K = 1, dura = VIVA.empuja.dura) => { const x = S[s]; x.modo = modo; x.t0 = B.t; x.K = K; x.dura = dura; };   /* dura: lo que dura la oleada (su envolvente) */

  /* ----- la orden del jugador ----- */
  V.orden = function (nombre) {
    const ok = V.fase !== 'huida' && V.fase !== 'fin' && ORDENES.includes(nombre);
    const e = { t: redondea(B.t, 3), tipo: 'orden', bando: 'a', nombre, texto: TEXTO[nombre] || String(nombre), respuesta: ok ? '¡Hou!' : '', ok,
      voz: 'viva-' + nombre, aliento: redondea(med(S.a.aliento)), tiempos: VIVA.orden };   /* VIVA-4: su voz grabada, el aliento al mandarla (la causa de la derrota) y los tiempos de la respuesta */
    if (!ok) return e;
    S.a.ordenado = true; ultOrden = B.t; ordenA.push(e);
    /* ING1 · el cuarto motivo, el bueno: tu capitán grita en el apuro (tu muro cede o está tocado) y los tuyos se rehacen; como mucho cada `cada` s */
    const Va = VIVA.motivos.voz;
    if (nombre !== 'avanzad' && tChoque != null && cri.a && MO.a.v >= Va.desde && B.t - MO.a.vozT >= Va.cada) {
      MO.a.vozT = B.t; const antes = MO.a.v; MO.a.v = Math.max(0, MO.a.v - Va.suma); const k = antes > 0 ? MO.a.v / antes : 0; MO.a.lados.izq *= k; MO.a.lados.der *= k; bA.motivos = MO.a.v;
      anota({ t: redondea(B.t, 3), tipo: 'motivo', motivo: 'voz', texto: 'tu capitán grita', bando: 'a', resta: redondea(MO.a.v - antes, 3), moral: redondea(bA.moral, 3), sonido: null }, true);
    }
    if (nombre === 'avanzad') ponModo('a', 'marcha');
    else if (nombre === 'empujad') ponModo('a', 'empuja', VIVA.empuja.K);
    else ponModo('a', 'aguanta');
    anota(e); return e;
  };

  /* ----- el ímpetu de cada columna, cada paso ----- */
  function envolvente(x, t) {   /* sube en `entra` s, se mantiene, baja en `sale` s */
    const E = VIVA.empuja, u = B.t - x.t0 - (t || 0); if (u < 0) return 0;
    return Math.min(suave(u / E.entra), suave(((x.dura || E.dura) - u) / E.sale));
  }
  /* cómo empuja Argos en este tramo: espera antes de empujar, K, duración del empuje y pausa */
  function parArgos() {
    const R = VIVA.ritmo;
    if (rt.tramo === 'calma') return { espera: 1, K: rt.kC, dura: rt.dC2, pausa: rt.pC };
    if (rt.tramo === 'presion') return { espera: 1, K: rt.kP * (0.9 + 0.2 * rnd()), dura: rt.dP2, pausa: rt.pP };
    return { espera: ar.marcha, K: ar.K, dura: ar.dura, pausa: ar.descanso };
  }
  function cambiaModos() {
    const a = S.a, b = S.b, E = VIVA.empuja;
    if (a.modo === 'empuja' && B.t - a.t0 >= E.dura) ponModo('a', 'jadea');
    else if (a.modo === 'jadea' && B.t - a.t0 >= VIVA.jadeo.dura) ponModo('a', 'marcha');
    /* Argos: marcha → empuja → descansa → marcha … (sus tiempos, de la semilla; adaptativo: no empuja sin aliento ni descansa con él lleno) */
    if (tChoque == null) { b.modo = 'marcha'; return; }
    const alB = med(b.aliento), u = B.t - b.t0;
    if (b.modo === 'marcha' && alB < 0.45) ponModo('b', 'descansa');   /* sin aliento no empuja: recobra el resuello */
    else if (b.modo === 'marcha') { const P = parArgos(), espera = P.espera * (0.35 + 1.3 * rnd()); if (!b.espera) b.espera = espera; if (u >= b.espera && alB > 0.5) { b.durPush = P.dura * (0.8 + 0.4 * rnd()); ponModo('b', 'empuja', P.K * (0.9 + 0.2 * rnd()), b.durPush); b.espera = 0; ar.fase++; } }
    else if (b.modo === 'empuja') { const enEmbate = rt.tEmb != null && B.t - rt.tEmb < VIVA.ritmo.durEmbate && !rt.hecha; if (u >= (b.durPush || ar.dura) || (alB < 0.25 && !enEmbate)) ponModo('b', 'descansa'); }   /* ING1: el embate no se para por falta de aliento */
    else if (b.modo === 'descansa') { if (!b.desc) b.desc = parArgos().pausa * (0.7 + 0.6 * rnd()); if ((u >= b.desc * 0.7 && alB > 0.6) || u > b.desc * 2) { ponModo('b', 'marcha'); b.desc = 0; } }   /* el ritmo de Argos no es de reloj: cada descanso, su largo */
  }
  function impetu(dt) {
    const E = VIVA.empuja;
    /* ímpetu de cada columna (sin aguantar): modo × aliento × ala */
    for (const s of ['a', 'b']) {
      const x = S[s];
      for (let c = 0; c < N; c++) {
        const al = x.aliento[c], enlace = x.b.cols[c].nEmp > 0, debil = s === 'b' && debilCol(c), off = Math.abs(c - (N - 1) / 2) * VIVA.argos.onda * (s === 'b' ? 1 : 0.5);
        let base = 1;
        if (x.modo === 'empuja') base = 1 + (x.K - 1) * envolvente(x, off);
        else if (x.modo === 'jadea') base = VIVA.jadeo.k;
        else if (x.modo === 'descansa') base = VIVA.descansa.k;
        else if (x.modo === 'aguanta') base = 1;
        const k = base * (VIVA.piso + (1 - VIVA.piso) * al) * (debil ? ar.fDebil : 1) * (s === 'b' && tChoque != null ? (1 - VIVA.argos.cansa * Math.min(1, (B.t - tChoque) / ar.cansaT)) * (1 + VIVA.argos.agarra * Math.max(0, bA.terreno)) : 1);
        const em = embate(); let kk = k; if (s === 'b' && em && ladoCol('a', N - 1 - c) === em.lado && B.t - em.t < VIVA.ritmo.durEmbate + 1) kk = k * VIVA.ritmo.embate;   /* el embate de Argos sobre un ala tuya (ING1: antes de la crisis y en ella) */
        x.kEf[c] = !cri[s] ? kk : ladoCol(s, c) === cri[s].lado ? kk * (x.modo === 'aguanta' ? VIVA.crisis.alaAguanta : VIVA.crisis.ala) : kk * VIVA.crisis.fuerte;   /* en crisis, su ala débil cede y la otra se agarra: el muro se comba */
        /* aliento */
        let d;
        if (x.modo === 'empuja') d = enlace ? -VIVA.gasta.empuja * envolvente(x, off) : -0.05 * envolvente(x, off);
        else if (x.modo === 'aguanta') d = VIVA.gana.aguanta;
        else if (x.modo === 'jadea') d = VIVA.gana.jadea;
        else if (x.modo === 'descansa') d = VIVA.gana.descansa;
        else d = enlace ? -VIVA.gasta.marcha : -VIVA.gasta.libre;
        if (d < 0 && debil) d *= VIVA.argos.alaGasta;
        x.aliento[c] = Math.max(0, Math.min(1, al + d * dt));
      }
    }
    /* ¡Aguantad!: iguala el ímpetu del rival que tiene delante (la columna c de 'a' tiene enfrente la 7−c de 'b') */
    if (S.a.modo === 'aguanta') for (let c = 0; c < N; c++) S.a.kEf[c] = Math.max(S.a.kEf[c], Math.min(VIVA.aguanta.tope, VIVA.aguanta.sigue * S.b.kEf[N - 1 - c]));
    for (const s of ['a', 'b']) for (let c = 0; c < N; c++) S[s].b.cols[c].kViva = S[s].kEf[c];
    /* el avance del motor: tu bloque, solo tras tu primera orden (y sin avanzar mientras aguantas, antes del choque); Argos sale a su hora */
    const ya = B.t >= ar.sale;
    bB.orden.avance = ya && !bB.roto ? (tChoque == null ? ar.paso : 1) : 0;
    bA.orden.avance = bA.roto || !S.a.ordenado ? 0 : (S.a.modo === 'aguanta' && tChoque == null ? 0 : 1);
    if (V.fase === 'huida' || V.fase === 'fin') { const gana = rompeQuien === 'a' ? bB : bA; gana.orden.avance = 0; }
  }

  /* ----- la crisis: se ve venir ----- */
  const cri = { a: null, b: null }; V.crisis = [];
  const frenteAla = lado => bA.terreno + med(bA.cols.filter((c, i) => ladoCol('a', i) === lado).map(c => c.d));   /* hasta dónde ha llegado un ala tuya (m; + = ganas) */
  function tramo(nombre, fuera) { if (rt.tramo === nombre) return; rt.tramo = nombre; rt.tTramo = B.t; rt.ts[nombre] = redondea(B.t, 3); fuera.push(anota({ t: redondea(B.t, 3), tipo: 'tramo', nombre }, true)); }
  /* el embate de Argos en curso: sobre el ala de tu crisis o, antes de ella, sobre el ala que el director eligió */
  /* ING1: los motivos que pesaron en un bando en los últimos 20 s (para el diario de la crisis y de la rotura) */
  function porQue(s) { const c = {}; for (const d of V.diario) if (d.tipo === 'motivo' && d.bando === s && B.t - d.t <= 20) c[d.motivo] = (c[d.motivo] || 0) + 1; return c; }
  function embate() { return cri.a ? { lado: cri.a.lado, t: cri.a.t } : (!rt.hecha && rt.tEmb != null ? { lado: rt.lado, t: rt.tEmb } : null); }
  function abreCrisis(s, lado, fuera) {
    cri[s] = { t: B.t, lado };
    if (s === 'a') { rt.reac = false; if (!(rt.tEmb != null && !rt.hecha && lado === rt.lado)) rt.f0 = frenteAla(lado); rt.cede = 0;   /* ING1: si la abre un embate, lo que cede cuenta desde que empezó el embate */ rt.cedeMax = 0; if (!rt.hecha) { rt.hecha = true; tramo('crisis', fuera); S.b.b.espera = 0; S.b.b.durPush = VIVA.ritmo.durEmbate; ponModo('b', 'empuja', rt.kP, VIVA.ritmo.durEmbate); } }   /* Argos se lanza sobre el ala que cede */
    const o = anota({ t: redondea(B.t, 3), tipo: 'crisis', fase: 'inicio', bando: s, lado, inicio: redondea(B.t, 3), moral: redondea(S[s].b.moral, 3), por: porQue(s) }, true); V.crisis.push(o); fuera.push(o);
  }
  function cierraCrisis(s, superada, fuera) {
    const c = cri[s]; if (!c) return; cri[s] = null;
    fuera.push(anota({ t: redondea(B.t, 3), tipo: 'crisisFin', bando: s, lado: c.lado, inicio: redondea(c.t, 3), dur: redondea(B.t - c.t, 1), cede: s === 'a' ? redondea(rt.cedeMax) : null, superada }, true));
    if (s === 'a') { if (superada) { rt.tRem = B.t; sg.deuda.a = bA.muertos; sg.deuda.b = bB.muertos; } tramo('remate', fuera); }   /* ING1: el remate siega desde cero (si no, los muertos de antes lo dejaban sin caídos y Argos no se hundía) */
  }
  function crisis(fuera) {
    if (tChoque == null || tRompe != null) return;
    const C = VIVA.crisis, u = B.t - tChoque, minC = s => s === 'a' ? Math.max(C.min, rt.dCr) : C.minB;
    if (!rt.tramo) tramo('calma', fuera); else if (rt.tramo === 'calma' && u >= rt.dC) tramo('presion', fuera);
    /* ING1: el director ya no abre tu crisis; Argos embiste un ala tuya (y vuelve a embestir mientras no haya crisis): la crisis llega cuando los motivos hunden tu moral */
    const seJuega = rt.tramo === 'presion' && bB.moral < VIVA.motivos.seJuega;   /* Argos va perdiendo: se lo juega todo a un embate antes de tiempo */
    if (!rt.hecha && !cri.a && !bA.roto && (u >= rt.dC + rt.dP || seJuega) && (rt.tEmb == null || B.t - rt.tEmb >= VIVA.ritmo.durEmbate + VIVA.motivos.embate)) {
      if (rt.tEmb == null) rt.f0 = frenteAla(rt.lado); rt.tEmb = B.t; S.b.b.espera = 0; S.b.b.durPush = VIVA.ritmo.durEmbate; ponModo('b', 'empuja', rt.kP, VIVA.ritmo.durEmbate);
      fuera.push(anota({ t: redondea(B.t, 3), tipo: 'embate', bando: 'b', lado: rt.lado }, true));
    }
    if (rt.tEmb != null && !rt.hecha) { rt.f0 = Math.max(rt.f0, frenteAla(rt.lado)); if (!bB.roto) bB.moral = Math.max(bB.moral, C.moral + 0.02); }   /* ING1: lo que cede tu ala cuenta desde lo más alto que llegó en los embates; Argos, en sus embates, no flaquea (va con todo) */
    for (const s of ['a', 'b']) {
      const b = S[s].b; if (b.roto) continue;
      if (!cri[s] && b.moral < C.moral && !(s === 'a' && rt.tramo === 'calma')) {
        const m = MO[s]; let lado = ar.debil;
        if (s === 'a') { const L = [], R = []; S.a.aliento.forEach((x, c) => (ladoCol('a', c) === 'izq' ? L : R).push(x)); lado = med(L) <= med(R) ? 'izq' : 'der'; }   /* tu ala más cansada */
        if (s === 'a' && rt.tEmb != null && !rt.hecha) lado = rt.lado;   /* el ala que Argos embiste */
        else if (Math.abs(m.lados.izq - m.lados.der) > 0.02) lado = m.lados.izq > m.lados.der ? 'izq' : 'der';   /* ING1: el ala donde más han pesado los motivos */
        abreCrisis(s, lado, fuera);
      } else if (cri[s] && B.t - cri[s].t >= minC(s) && b.moral > C.fin && (s !== 'a' || rt.reac)) cierraCrisis(s, true, fuera);
      if (cri[s] && B.t - cri[s].t < (s === 'a' && !rt.reac ? Math.max(minC(s), VIVA.ritmo.sinReaccion) : minC(s))) b.moral = Math.max(b.moral, C.suelo);   /* aún no rompe: su ala cede y las últimas filas vacilan */
    }
    if (cri.a) { if (S.a.modo === 'aguanta' || S.a.modo === 'empuja') rt.reac = true; rt.cede = rt.f0 - frenteAla(cri.a.lado); rt.cedeMax = Math.max(rt.cedeMax, rt.cede); }
    bA.forzada = 0;   /* ING1: si no reaccionas, ya no se hunde por decreto: caen tus hombres, se comba tu ala y huyen los de atrás (los motivos) */
    const blando = cri.a || cri.b || embate() ? C.muelle : null;   /* los dos muros se ablandan: el que gana se mete por el ala que cede (ING1: también en el embate, para que tu ala pueda ceder) */
    for (const b of [bA, bB]) { if (blando == null) { b.muelleViva = null; continue; }   /* VIVA-4: pero cada uno se endurece con su comba (semilla 1: llegaba a 12 m y los muros se mezclaban) */
      const s = b === bA ? 'a' : 'b', L = [], R = []; b.cols.forEach((col, c) => (ladoCol(s, c) === 'izq' ? L : R).push(col.d));
      const [c0, c1, duro] = C.duro, dif = Math.abs(med(L) - med(R)); b.muelleViva = lerp(blando, duro, suave((dif - c0) / (c1 - c0))); }
  }

  /* ----- ING1 · los motivos de la moral (azar propio, para no mover el resto de la batalla) ----- */
  const rm = crearAzar(mezcla(semilla + 0x30A1)), MO = { a: { v: 0, lados: { izq: 0, der: 0 }, flT: -99, huT: null, vozT: -99 }, b: { v: 0, lados: { izq: 0, der: 0 }, flT: -99, huT: null } };
  V.motivos = MO;
  const ladoDe = h => ladoCol(h.bando, h.col);
  function motiva(s, motivo, x, fuera) {
    const M = VIVA.motivos[motivo], m = MO[s], b = S[s].b, antes = m.v, ciego = s === 'b' && !cri.a && embate() ? VIVA.motivos.ciego : 1;   /* Argos, en su embate, va con todo: le pesa menos */
    m.v = Math.min(VIVA.motivos.tope, m.v + (x.resta != null ? x.resta : M.resta) * ciego); const resta = m.v - antes;
    if (x.lado) m.lados[x.lado] += resta;
    b.motivos = m.v; b.causaMotivo = MOTIVOS[motivo];
    const o = anota(Object.assign({ t: redondea(B.t, 3), tipo: 'motivo', motivo, texto: MOTIVOS[motivo], bando: s, resta: redondea(resta, 3), moral: redondea(b.moral, 3),
      sonido: { grupo: M.sonido, v: M.v, tras: M.tras || 0 } }, x.extra || {}, x.lado ? { lado: x.lado } : {}), x.cuadro);
    fuera.push(o); return o;
  }
  V.motiva = (s, motivo, x = {}) => { const f = []; motiva(s, motivo, Object.assign({ cuadro: true }, x), f); return f[0]; };   /* para las pruebas y para forzar un momento */
  /* (1) cae el de al lado: los vecinos vivos del caído (los que lo ven caer); la escena los encoge */
  function motivoCae(e, fuera) {
    const h = B.porId(e.id); if (!h || tChoque == null || tRompe != null) return;
    const s = String(e.id).split(':')[0], b = S[s].b, R = VIVA.motivos.vecino.radio;
    const vec = B.hombres.filter(o => o !== h && o.bloque === b && o.vivo && !o.huye && Math.hypot(o.x - h.x, o.z - h.z) <= R).slice(0, 4);
    if (!vec.length) return;
    const Vm = VIVA.motivos.vecino, lado = ladoDe(h), seguidos = V.diario.filter(d => d.tipo === 'motivo' && d.motivo === 'vecino' && d.bando === s && d.lado === lado && B.t - d.t <= Vm.seguidos).length;   /* caen seguidos en la misma ala: pesa más */
    motiva(s, 'vecino', { resta: Vm.resta * Math.min(1, vec.length / 2) * Math.min(Vm.tope, 1 + Vm.racha * seguidos), lado, cuadro: cuadroId(e.id), extra: { id: e.id, vecinos: vec.map(o => o.id), x: redondea(h.x), z: redondea(h.z) } }, fuera);
  }
  /* (2) te pillan el flanco: tu ala se queda atrás (lo llama el detector de la comba) */
  function motivoFlanco(s, lado, dif, primera, fuera) {
    const m = MO[s]; if (!primera && B.t - m.flT < VIVA.motivos.flanco.cada) return; m.flT = B.t;
    motiva(s, 'flanco', { resta: primera ? VIVA.motivos.flanco.resta : VIVA.motivos.flanco.otra, lado, cuadro: true, extra: { m: redondea(dif) } }, fuera);
  }
  /* (3) huyen los tuyos cerca: con la moral muy baja, uno de la última fila echa a correr (del ala que más ha sufrido); los demás lo ven */
  function motivoHuyen(fuera) {
    if (tChoque == null || tRompe != null) return;
    const H = VIVA.motivos.huyen;
    for (const s of ['a', 'b']) {
      const m = MO[s], b = S[s].b; if (b.roto || b.moral >= H.moral || (s === 'a' && cri.a && rt.reac)) { m.huT = null; continue; }   /* si su capitán los sostiene en la crisis (reaccionas), no se van */
      if (m.huT == null) { m.huT = B.t + lerp(H.cada[0], H.cada[1], rm()) * 0.5; continue; }
      if (B.t < m.huT) continue;
      m.huT = B.t + lerp(H.cada[0], H.cada[1], rm());
      const lado = m.lados.izq >= m.lados.der ? 'izq' : 'der';
      let mejor = null;
      for (let c = 0; c < N; c++) { const col = b.cols[c], h = col.ids[col.ids.length - 1]; if (!h || col.ids.length < 2 || h === B.tu.h || !h.vivo || h.huye) continue;
        const k = h.fila * 10 + (ladoCol(s, c) === lado ? 5 : 0) + rm(); if (!mejor || k > mejor[0]) mejor = [k, h]; }
      if (!mejor) continue;
      const h = mejor[1]; B.forzar.huye(h);
      motiva(s, 'huyen', { lado: ladoCol(s, h.col), cuadro: cuadroId(h.id), extra: { id: h.id, x: redondea(h.x), z: redondea(h.z) } }, fuera);
    }
  }
  /* lo restado se va olvidando: más deprisa si aguantan (tú) o descansan (Argos) */
  function olvida(dt) {
    const em = !cri.a && embate();   /* Argos, en su embate, va con todo y no mira lo que pasa a su lado */
    for (const s of ['a', 'b']) { const m = MO[s], q = (S[s].modo === 'aguanta' || S[s].modo === 'descansa' || (s === 'b' && em) ? VIVA.motivos.calma : 1) * VIVA.motivos.vuelve * dt;
      if (m.v > 0) { const k = Math.max(0, m.v - q) / m.v; m.v *= k; m.lados.izq *= k; m.lados.der *= k; } S[s].b.motivos = m.v; }
  }

  /* ----- VIVA-6 · la siega: el ritmo reparte muertos (azar propio, para no mover el resto de la batalla) ----- */
  const rz = crearAzar(mezcla(semilla + 0x5EC4)), sg = { primera: null, deuda: { a: 0, b: 0 }, ult: -99 };
  function siega(dt) {
    if (tChoque == null || tRompe != null || !rt.tramo) return;
    const G = VIVA.siega, pas = !S.a.ordenado, pp = pas && cri.a, emb = !cri.a && embate(), tr = emb ? 'embate' : rt.tramo;   /* ING1: el embate de Argos siega casi solo a los tuyos */
    const pA = pp ? G.pasivo : tr === 'crisis' && cri.a && rt.reac ? G.pAguanta : G.pA[tr], ritmo = dt / G.cada[tr] * (pp ? G.kPasivo : 1);
    if (sg.primera == null) sg.primera = tChoque + lerp(G.primera[0], G.primera[1], rz());
    if (B.t < sg.primera) return;
    if (sg.primera > 0) { sg.deuda[rz() < pA ? 'a' : 'b'] += 1; sg.primera = 0; }   /* el primer caído */
    sg.deuda.a += ritmo * pA; sg.deuda.b += ritmo * (1 - pA);
    const falta = { a: sg.deuda.a - bA.muertos, b: sg.deuda.b - bB.muertos };
    const s = falta.a >= falta.b ? 'a' : 'b';
    if (falta[s] < 1 || B.t - sg.ult < G.hueco) return;
    const b = S[s].b;
    if (!cri[s] && !(s === 'b' && rt.tramo === 'remate') && !(s === 'a' && emb) && b.moral < VIVA.crisis.moral + G.respeta) return;   /* la siega no decide la batalla: no hunde a nadie antes de su hora */
    let orden = [...Array(N).keys()].filter(c => cuadroId(s + ':0:' + c)).map(c => [c, rz()]);   /* a la vista del jugador */
    if (s === 'a' && (cri.a || emb)) { const la = cri.a ? cri.a.lado : emb.lado; orden = orden.map(([c, r]) => [c, r + (ladoCol('a', c) === la ? G.alaCede : 1 - G.alaCede)]); }   /* en la crisis, dónde caen los tuyos (alaCede 1: en el ala que cede; 0: en la que se agarra) */
    orden.sort((x, y) => y[1] - x[1]);
    for (const [c] of orden) {
      const h = b.cols[c].ids[0];
      if (!h || !h.vivo || h.huye || h === B.tu.h || h.d.fase === 'arma' || h.d.fase === 'golpe') continue;
      if (B.forzar.lanzada(h)) { sg.ult = B.t; return; }
    }
    sg.ult = B.t - G.hueco + 0.5;   /* nadie al alcance: lo intenta en medio segundo */
  }

  /* ----- el jugador simulado ----- */
  const vista = [];   /* lo que Argos hacía hace `reaccion` s */
  function juegaBot() {
    if (!bot || bot === 'pasivo' || V.fase === 'huida' || V.fase === 'fin') return;
    const a = S.a, b = S.b, t = B.t; vista.push([t, b.modo, med(b.aliento)]); while (vista.length > 1 && t - vista[1][0] >= VIVA.bot.reaccion) vista.shift();
    const [, mB, alB] = vista[0], alA = med(a.aliento);
    if (!a.ordenado) { if (t >= VIVA.bot.avanza) V.orden('avanzad'); return; }
    if (tChoque == null) return;
    if (cri.a && a.modo !== 'aguanta' && a.modo !== 'empuja' && t - ultOrden > 1.2) { V.orden('aguantad'); return; }   /* su ala cede: ¡Aguantad! */
    if (t - ultOrden < VIVA.bot.pausa) return;
    if (a.modo === 'empuja') return;
    if (mB === 'empuja' || alA < 0.4) { if (a.modo !== 'aguanta') V.orden('aguantad'); return; }
    if (a.modo === 'aguanta') { if (alA > VIVA.bot.listo && (alB < 0.65 || mB === 'descansa')) V.orden('empujad'); else if (alA > 0.9) V.orden('avanzad'); return; }
    if (a.modo === 'jadea') return;
    if (alB < 0.65 && alA > VIVA.bot.listo) V.orden('empujad');
  }

  /* ----- el paso ----- */
  V.paso = function (dt) {
    const fuera = [];
    if (V.fase === 'fin') return fuera;
    cambiaModos(); const n0 = ordenA.length; juegaBot(); for (const e of ordenA.slice(n0)) fuera.push(e);   /* las órdenes del bot salen con este paso */
    /* la voluntad de Argos se va apagando con la lucha: desde 0,7·cansaT crece un descuento de moral hasta `ruina` (la batalla acaba aunque las líneas se separen) */
    if (tChoque != null && !bB.roto) { bB.forzada = VIVA.argos.ruina * suave((B.t - tChoque - 0.7 * ar.cansaT) / VIVA.argos.ruinaT); bB.causaForzada = bB.forzada > 0.05 ? 'cansancio' : null; }   /* ING1: en el remate ya no se hunde por decreto: la rompen los motivos */
    olvida(dt);
    crisis(fuera);
    motivoHuyen(fuera);
    siega(dt);
    impetu(dt);
    const ev = B.paso(dt), t = B.t, tt = redondea(t, 3);
    hF.push([t, bA.terreno]); while (hF.length > 1 && t - hF[1][0] >= 1) hF.shift(); vF = hF.length > 1 ? (bA.terreno - hF[0][1]) / Math.max(0.2, t - hF[0][0]) : 0;
    for (const e of ev) { fuera.push(e);
      if (e.tipo === 'cae') { anota({ t: e.t, tipo: 'cae', id: e.id, bando: e.bando }, cuadroId(e.id)); const p = String(e.id).split(':'); if (+p[1] === 0) huecos.push({ t: t + 1.0, id: e.id, por: 'cae' }); motivoCae(e, fuera); }
      else if (e.tipo === 'relevo') anota({ t: e.t, tipo: 'hueco', id: e.a, por: 'relevo' }, cuadroId(e.de));
      else if (e.tipo === 'golpe' && (e.res === 'parada' || e.res === 'bloqueo')) anota({ t: e.t, tipo: 'parada', de: e.de, a: e.a, bando: String(e.a).split(':')[0], bloqueo: e.res === 'bloqueo' }, cuadroId(e.de) || cuadroId(e.a));   /* el aspis recibe la lanza: parada (a tiempo, abre al rival) o bloqueo (ya alzado): las dos sacan chispa */
      else if (e.tipo === 'rompe') { anota({ t: e.t, tipo: 'rompe', bando: e.bloque, causa: e.causa, por: porQue(e.bloque) }); if (tRompe == null) { tRompe = t; rompeQuien = e.bloque; cierraCrisis('a', false, fuera); cierraCrisis('b', false, fuera); tramo('remate', fuera); sueloRompe = bA.terreno; V.fase = 'huida'; fuera.push({ t: tt, tipo: 'fase', fase: 'huida' }); } }
      else if (e.tipo === 'huye' && tRompe != null) anota({ t: e.t, tipo: 'huye', id: e.id, bando: String(e.id).split(':')[0] }, cuadroId(e.id));
    }
    for (let i = huecos.length - 1; i >= 0; i--) if (t >= huecos[i].t) { const h = huecos.splice(i, 1)[0]; const p = h.id.split(':'), b = S[p[0]].b; if (b.cols[+p[2]].ids.length && !b.roto) { const o = anota({ t: tt, tipo: 'hueco', id: h.id, por: h.por }, cuadroId(h.id)); fuera.push(o); } }
    /* el choque */
    if (tChoque == null && bA.cols.some(c => c.nEmp > 0)) { tChoque = t; V.fase = 'lucha'; for (const s of ['a', 'b']) { S[s].t0 = t; } const o = anota({ t: tt, tipo: 'choque' }, true); fuera.push(o); fuera.push({ t: tt, tipo: 'fase', fase: 'lucha' }); }
    else if (tChoque == null && V.fase === 'arenga' && (t >= VIVA.arenga || S.a.ordenado)) { V.fase = 'marcha'; fuera.push({ t: tt, tipo: 'fase', fase: 'marcha' }); }
    /* la línea: oleadas (global y por alas) y comba, desde el choque y mientras nadie rompe */
    if (tChoque != null && tRompe == null) {
      const mm = (cols, b) => cols.reduce((x, c) => x + b.cols[c].d, 0) / cols.length, izqA = [0, 1, 2, 3], derA = [4, 5, 6, 7];
      const F = bA.terreno + (mm(derA, bA) + mm(izqA, bA)) / 2, FI = bA.terreno + mm(izqA, bA), FD = bA.terreno + mm(derA, bA);
      const gate = Math.round(t * 30) % 8 === 0;   /* ~4 muestras por s */
      if (gate) {
        const g = detG(t, F), i = detI(t, FI), d = detD(t, FD);
        if (g) { cuentaOleadas++; if (ultSentido && g.sig !== ultSentido) sentidos++; ultSentido = g.sig; const o = anota({ t: tt, tipo: 'oleada', sentido: g.sig > 0 ? 'a' : 'b', m: redondea(g.m), total: redondea(g.m), ala: null }, true); detG.o = o; V.oleadas.push(o); fuera.push(o); }
        for (const [x, ala] of [[i, 'izq'], [d, 'der']]) if (x) { const o = anota({ t: tt, tipo: 'oleada', sentido: x.sig > 0 ? 'a' : 'b', m: redondea(x.m), ala }, true); fuera.push(o); }
      }
      for (const s of ['a', 'b']) {
        const b = S[s].b, L = [], R = []; b.cols.forEach((col, c) => (ladoCol(s, c) === 'izq' ? L : R).push(col.d));
        const dI = med(L), dD = med(R), dif = Math.abs(dI - dD), lado = dI < dD ? 'izq' : 'der';   /* el ala que va por detrás */
        if (dif > V.combaMax.m) V.combaMax = { m: redondea(dif), bando: s, lado, t: tt };
        const g = b.terreno + (lado === 'izq' ? dI : dD), hA = hAla[s]; hA.push([t, g, lado]); while (hA.length > 1 && t - hA[0][0] > VIVA.motivos.flanco.ventana) hA.shift();
        const cede = dif >= VIVA.motivos.flanco.dif && hA[0][2] === lado && hA[0][1] - g >= VIVA.motivos.flanco.cede;   /* ING1: el ala atrasada está perdiendo suelo ahora (no es solo que la otra avance) */
        if (!combaAct[s] && dif >= VIVA.comba.arma) { combaAct[s] = true; const o = anota({ t: tt, tipo: 'comba', bando: s, lado, m: redondea(dif) }, true); fuera.push(o); if (cede) motivoFlanco(s, lado, dif, true, fuera); }
        else if (combaAct[s] && dif < VIVA.comba.desarma) combaAct[s] = false;
        else if (combaAct[s] && dif >= VIVA.comba.arma && cede) motivoFlanco(s, lado, dif, MO[s].flT < 0, fuera);   /* ING1: mientras tu ala siga atrás, sigue pesando */
      }
    }
    /* el veredicto: unos segundos después de la rotura */
    if (tRompe != null && t >= tRompe + VIVA.finTras) {
      const gana = rompeQuien === 'a' ? 'b' : 'a';
      V.veredicto = { gana, caidosA: bA.muertos, caidosB: bB.muertos, suelo: redondea(sueloRompe, 1), t: redondea(t, 1),
        texto: gana === 'a' ? 'Argos huye. El campo es tuyo.' : 'Tu muro se ha roto.' };
      if (gana === 'b') V.veredicto.causa = causaDerrota(V.diario);   /* VIVA-4 (pase de VIVA-2): una línea de por qué, sacada del diario */
      V.fase = 'fin'; fuera.push(anota(Object.assign({ tipo: 'veredicto' }, V.veredicto))); fuera.push({ t: tt, tipo: 'fase', fase: 'fin' });
    }
    return fuera;
  };
  /* fuerza de la crisis tuya (0–1): lo que ha cedido el ala (3 m = 1) o lo baja que está tu moral, lo que sea mayor */
  const fuerzaCris = () => cri.a ? Math.max(0, Math.min(1, Math.max(rt.cede / 3, (0.6 - bA.moral) / 0.35))) : 0;
  V.estado = () => ({ t: redondea(B.t, 2), fase: V.fase, tChoque, frente: redondea(bA.terreno), tRompe,
    tramo: rt.tramo, tTramo: rt.tTramo == null ? null : redondea(B.t - rt.tTramo, 2), vFrente: redondea(vF),
    crisis: { activa: !!cri.a, lado: cri.a ? cri.a.lado : null, fuerza: redondea(fuerzaCris()), cede: redondea(Math.max(0, rt.cede)), reaccionas: !!cri.a && rt.reac },
    a: { modo: S.a.modo, aliento: redondea(med(S.a.aliento)), alientoCol: S.a.aliento.map(x => redondea(x)) },
    b: { modo: S.b.modo, aliento: redondea(med(S.b.aliento)), alientoCol: S.b.aliento.map(x => redondea(x)) } });
  V.resumen = () => ({ oleadas: cuentaOleadas, sentidos, combaMax: V.combaMax, tChoque, tRompe, rompeQuien });
  return V;
}
