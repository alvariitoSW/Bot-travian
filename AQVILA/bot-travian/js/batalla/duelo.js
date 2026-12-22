/* AQVILA · OB-P1 · El duelo hombre a hombre del motor único. Sin pantalla: corre en Node.
   Un golpe tiene cuatro tiempos que se ven:
     ARMAR (rojo): el que ataca echa atrás la lanza. Dura DUELO.arma s (el jugador, DUELO.armaTu: más rápido, porque lo decide él).
     GOLPE: la lanzada. Dura DUELO.golpe s; al acabar, el IMPACTO (se resuelve).
     ABIERTO (verde): si el otro paró A TIEMPO, el que atacó se queda abierto DUELO.abierto s: el siguiente golpe contra él entra casi seguro.
     RECUPERA: vuelve a la guardia.
   PARAR A TIEMPO: alzar el escudo dentro de la VENTANA: desde DUELO.ventana s antes del fin del armado hasta el impacto.
     Alzado antes (ya lo tenías arriba): BLOQUEO: no te hiere, pero cansa y no lo abre. Sin escudo arriba: se tira el golpe.
   CERCA-1: el que ataca a veces AMAGA (fase 'arma' con d.amago: se corta en d.corta y vuelve a la guardia) o TANTEA (fase 'tantea'); el que recibe
     responde (para, bloquea, recula, encaja, aire) y tras encajar o recular se recompone; el ritmo sale del temperamento de cada uno, nunca a compás.
   Sale de js/combate.js: el azar (crearAzar), el arco del aspis (ESCUDOS), el ángulo de llegada, el flanco y la espalda, el cansancio que falla.
   Cifras: licencia de juego. */
import { ESCUDOS, anguloLlegada, FLANCO, ESPALDA, FALLA, LENTO } from '../combate.js';

export const DUELO = { arma: 0.62, armaTu: 0.3, ventana: 0.38, golpe: 0.22, recupera: 0.45, abierto: 0.95, bajaEscudo: 0.35, cono: 42,
  /* CERCA-1 · la intención y el ritmo (licencia de juego): */
  amago: 0,        /* de cada golpe que decide dar, cuántos empiezan con un amago (por lo astuto que es) */
  corta: [0.35, 0.6], /* el amago se corta a esta fracción del armado */
  tantea: 0,       /* cuántos buscan antes el hueco: un tanteo corto, de lado */
  tanteo: [0.25, 0.55], /* lo que dura el tanteo (s) */
  recula: 0,        /* de los golpes que fallan sin escudo, cuántos los esquiva el otro echándose atrás (el golpe se queda corto) */
  recompone: { encaja: [0, 0], recula: [0, 0] },   /* antes [0.9, 1.9] y [0.45, 0.95] */ /* lo que tarda en volver a atacar el que encajó o reculó (s) */
  rafaga: 0,       /* tras un golpe bloqueado, cuántos encadenan otro enseguida */
  prisa: 0.25, respiro: 0.2, /* de las esperas: cuántas son un arranque inmediato y cuántas un respiro largo */
  tarde: 0.25,
  /* retirado CERCA-1 (director, 06/12): amago 0,14, tantea 0,14, recula 0,5, rafaga 0,35, recompone, ritmo, contesta, caída de espaldas y paso 0,75 de encaja
     rompían ob-p1-atraviesa: cualquier cambio del tempo mueve los cuadros que mide y salen cruces en c30-14/19/27, cede y huida (probado por partes y solo
     en el duelo del jugador: siempre SUBE). Apagados, la batalla es la de antes (BIEN). Interruptores: */
  ritmo: false,       /* el ritmo irregular (prisa, respiro, tempo de cada uno) */
  contesta: false,    /* el que paró contesta enseguida */
  soloTu: true,       /* CERCA-1: lo nuevo solo en el duelo del jugador (en el resto de la línea cambiaba los cuadros y salían cruces en ob-p1-atraviesa) */
  caeEspalda: false,  /* el golpeado de través cae algo hacia su espalda */
  pasoEncaja: 0.55 }; /* m que recula el que encaja (0,55 era el de antes) */      /* el jugador que alza el escudo hasta 0,25 s después del golpe: llegó tarde (se le avisa) */

/* CERCA-1 · LO VIVO: los valores encendidos. Solo los usa la batalla creada con crearBatalla({ vivo: true }) (el duelo jugable,
   ?momento=mano&vivo=1). El choque de 30 s y los momentos congelados siguen con DUELO (apagado): sus pruebas (ob-p1-atraviesa, pies, fila)
   miden cuadros fijos y cualquier cambio del tempo les mueve los cruces (ver arriba). */
export const VIVO = { amago: 0.14, tantea: 0.14, recula: 0.5, rafaga: 0.35, recompone: { encaja: [0.9, 1.9], recula: [0.45, 0.95] },
  ritmo: true, contesta: true, soloTu: false, caeEspalda: true, pasoEncaja: 0.75 };

/* ¿cubre el escudo un golpe que llega desde el ángulo ang (grados; 0 de frente, + por su izquierda)? */
export function enArco(def, ang) { const E = ESCUDOS[def.escudoTipo]; return !!(E && E.arco) && ang >= E.arco[0] - 8 && ang <= E.arco[1]; }

/* empieza a armar el golpe contra rival en el instante t. tu: lo pide el jugador */
export function armar(atk, rival, t, tu = false) {
  if (!atk.vivo || atk.huye || !rival) return false;
  const f = atk.d.fase; if (f !== 'guardia' && f !== 'espera') return false;
  atk.d = { fase: 'arma', t0: t, fin: t + (tu ? DUELO.armaTu : DUELO.arma), rival: rival.id, tu };
  return true;
}
/* alza (si = true) o baja el escudo en el instante t */
export function escudo(h, t, si) {
  if (si && !h.escudo.alzado) { h.escudo.alzado = true; h.escudo.desde = t; }
  else if (!si && h.escudo.alzado) { h.escudo.alzado = false; h.escudo.bajo = t; }
}
/* cómo para def el golpe de atk que llega ahora: 'parada' (a tiempo: lo abre), 'bloqueo' (ya estaba alzado) o 'nada' */
export function juzgaParada(def, atk) {
  if (!def.escudo.alzado) return 'nada';
  if (!enArco(def, anguloLlegada(def, atk))) return 'nada';
  return def.escudo.desde >= atk.d.fin - DUELO.ventana ? 'parada' : 'bloqueo';
}
/* probabilidad de que la lanzada entre (sin escudo que pare): ataque contra defensa, cansancio, flanco y si el otro está abierto */
export function acierto(atk, def, ang) {
  if (def.d.fase === 'abierto') return 0.95;
  let p = 0.5 + (atk.tropa.ataque - def.tropa.defensa) / 100;
  if (!enArco(def, ang)) p += 0.2;
  p *= 1 - FALLA * atk.cansancio;
  return Math.max(0.08, Math.min(0.92, p));
}
/* el daño (en vida, 0–1): lo normal lo come la armadura en parte; lo perforante pasa entero (Rome II) */
export function dano(atk, def, ang, rnd) {
  const A = atk.tropa, D = def.tropa, lado = Math.abs(ang) > 120 ? ESPALDA : !enArco(def, ang) ? FLANCO : 1;
  const normal = A.dano * (1 - (D.armadura / 100) * (0.5 + 0.5 * rnd()));
  return (normal + A.perforante) / 100 * (0.7 + 0.6 * rnd()) * lado * (def.d.fase === 'abierto' ? 1.5 : 1) * (1 + (atk.cargaK || 0));
}
/* el impacto: resuelve el golpe de atk contra def. Devuelve { res: 'parada'|'bloqueo'|'falla'|'herida'|'muerte', dano, ang } */
export function impacto(atk, def, rnd) {
  const ang = anguloLlegada(def, atk), par = juzgaParada(def, atk);
  if (par === 'parada') return { res: 'parada', dano: 0, ang };
  if (par === 'bloqueo') return { res: 'bloqueo', dano: 0, ang };
  if (rnd() > acierto(atk, def, ang)) return { res: 'falla', dano: 0, ang };
  const d = dano(atk, def, ang, rnd);
  return { res: def.vida - d <= 0 ? 'muerte' : 'herida', dano: d, ang };
}
/* CERCA-1 · el temperamento de cada hombre, fijo, sacado de su semilla (sin gastar azar): su tempo (lento > 1, vivo < 1),
   lo crédulo que es ante un amago (0–1) y lo dado que es a amagar o tantear (0–1) */
const frac = x => x - Math.floor(x);
export function temple(h) { const s = h.semilla || 0.5; return { tempo: 0.7 + 0.7 * frac(s * 7.31), credulo: 0.15 + 0.7 * frac(s * 13.7), astuto: 0.3 + 1.4 * frac(s * 29.3) }; }
/* lo que espera un hombre entre golpe y golpe (s): el ciclo de su arma por su tempo, más largo si está cansado, y un azar que NO va a compás:
   a veces sale enseguida (se lanza), lo normal es una espera media y a veces se toma un respiro largo */
export function espera(h, rnd, rnd2 = rnd, ritmo = DUELO.ritmo) {
  if (!ritmo) return h.tropa.ciclo * (1 + LENTO * h.cansancio) * (0.45 + 0.9 * rnd());   /* el ritmo de antes (interruptor CERCA-1) */
  const base = h.tropa.ciclo * (1 + LENTO * h.cansancio) * temple(h).tempo, r = rnd2();
  if (r < DUELO.prisa) return base * (0.03 + 0.2 * rnd());
  if (r < 1 - DUELO.respiro) return base * (0.45 + 0.9 * rnd());
  return base * (1.6 + 2 * rnd() + 0.8 * h.cansancio);
}
/* lo que hará la IA de def ante un golpe que se arma: alzar a tiempo (t dentro de la ventana), alzar antes (bloqueo) o nada.
   Lee mejor quien tiene más defensa y peor quien está cansado. Devuelve el instante en que alzará el escudo, o null */
export function planDefensa(def, atk, rnd, enganado = false) {
  const lee = (0.12 + def.tropa.defensa / 100 * 0.55) * (1 - 0.5 * def.cansancio) * (enganado ? 0.4 : 1), r = rnd();   /* engañado por un amago: lee peor el golpe de verdad */
  const fin = atk.d.fin;
  if (r < lee) return fin - DUELO.ventana * (0.2 + 0.7 * rnd());          /* a tiempo */
  if (r < lee + 0.2) return Math.max(atk.d.t0, fin - DUELO.ventana - 0.15); /* antes de tiempo: bloquea sin abrir */
  return null;
}
/* CERCA-1 · ante un amago: ¿se lo cree def y alza el escudo en falso? Devuelve el instante en que lo alza, o null (no se inmuta) */
export function picaAmago(def, t, rnd) { return rnd() < temple(def).credulo * (1 - 0.4 * def.cansancio) ? t + 0.06 + 0.12 * rnd() : null; }
/* para el jugador: cuándo alzó el escudo respecto al golpe que le llega ahora: 'pronto', 'a tiempo' o 'tarde' (sin escudo arriba) */
export function cuandoAlzo(def, atk) { if (!def.escudo.alzado) return 'tarde'; return def.escudo.desde >= atk.d.fin - DUELO.ventana ? 'a tiempo' : 'pronto'; }
