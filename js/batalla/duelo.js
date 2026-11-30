/* AQVILA · OB-P1 · El duelo hombre a hombre del motor único. Sin pantalla: corre en Node.
   Un golpe tiene cuatro tiempos que se ven:
     ARMAR (rojo): el que ataca echa atrás la lanza. Dura DUELO.arma s (el jugador, DUELO.armaTu: más rápido, porque lo decide él).
     GOLPE: la lanzada. Dura DUELO.golpe s; al acabar, el IMPACTO (se resuelve).
     ABIERTO (verde): si el otro paró A TIEMPO, el que atacó se queda abierto DUELO.abierto s: el siguiente golpe contra él entra casi seguro.
     RECUPERA: vuelve a la guardia.
   PARAR A TIEMPO: alzar el escudo dentro de la VENTANA: desde DUELO.ventana s antes del fin del armado hasta el impacto.
     Alzado antes (ya lo tenías arriba): BLOQUEO: no te hiere, pero cansa y no lo abre. Sin escudo arriba: se tira el golpe.
   Sale de js/combate.js: el azar (crearAzar), el arco del aspis (ESCUDOS), el ángulo de llegada, el flanco y la espalda, el cansancio que falla.
   Cifras: licencia de juego. */
import { ESCUDOS, anguloLlegada, FLANCO, ESPALDA, FALLA, LENTO } from '../combate.js';

export const DUELO = { arma: 0.62, armaTu: 0.3, ventana: 0.38, golpe: 0.22, recupera: 0.45, abierto: 0.95, bajaEscudo: 0.35, cono: 42 };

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
/* lo que espera un hombre entre golpe y golpe (s): el ciclo de su arma, más largo si está cansado, y algo de azar */
export function espera(h, rnd) { return h.tropa.ciclo * (1 + LENTO * h.cansancio) * (0.45 + 0.9 * rnd()); }
/* lo que hará la IA de def ante un golpe que se arma: alzar a tiempo (t dentro de la ventana), alzar antes (bloqueo) o nada.
   Lee mejor quien tiene más defensa y peor quien está cansado. Devuelve el instante en que alzará el escudo, o null */
export function planDefensa(def, atk, rnd) {
  const lee = (0.12 + def.tropa.defensa / 100 * 0.55) * (1 - 0.5 * def.cansancio), r = rnd();
  const fin = atk.d.fin;
  if (r < lee) return fin - DUELO.ventana * (0.2 + 0.7 * rnd());          /* a tiempo */
  if (r < lee + 0.2) return Math.max(atk.d.t0, fin - DUELO.ventana - 0.15); /* antes de tiempo: bloquea sin abrir */
  return null;
}
