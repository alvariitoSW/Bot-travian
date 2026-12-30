// Los capítulos de la primera parte, en orden. sitio(calidad) dice qué se carga; crea, qué se juega; det, hasta dónde puede subir la hierba. «linea» se lee mientras carga.
import {loma} from './loma.js';import {barco} from './barco.js';import {tormenta} from './tormenta.js';import {orilla} from './cap-orilla.js';import {tarde} from './cap-tarde.js';import {noche} from './cap-noche.js';import {alba} from './cap-alba.js';import {lanza_} from './cap-lanza.js';import {vivir} from './cap-vivir.js';// [obra]
// cada vez que el mar te devuelve, la playa es otra: otro sitio, otros restos y otra luz
const HORAS=['manana','ocaso','alba'];
export const CAPS={
 tormenta:{nombre:'La tormenta',linea:'325 a. C. Una nave de Nearco, camino de Persia.',sitio:c=>barco({calidad:c}),crea:tormenta},
 orilla:{nombre:'La orilla',linea:'',det:.6,sitio:(c,E)=>loma({calidad:c,lugar:'cala',hora:HORAS[(E?.vueltas||0)%HORAS.length],semilla:1+(E?.vueltas||0),fuego:true}),crea:orilla},
 tarde:{nombre:'La tarde',linea:'El camino sube hasta un árbol.',sitio:c=>loma({calidad:c,fuego:true}),crea:tarde},
 noche:{nombre:'La noche',linea:'',sitio:c=>loma({calidad:c,noche:true}),crea:noche},
 temporal:{nombre:'La noche de tormenta',linea:'El mar viene a por él.',sigue:'alba',sitio:c=>loma({calidad:c,noche:true}),crea:X=>noche(X,{tormenta:true})},
 alba:{nombre:'El alba',linea:'Amanece.',det:.6,sitio:c=>loma({calidad:c,lugar:'cala',hora:'alba'}),crea:alba},
 // [obra] suelto, sin final, y con su propia partida (aparte): de día y de noche, la misma playa
 vivir:{nombre:'Vivir en la playa',linea:'',det:.6,aparte:'vivir',sitio:(c,E)=>loma({calidad:c,lugar:'cala',hora:E?.vivir?.noche?'noche':(E?.vivir?.dia||1)%3===0?'ocaso':'manana',fuego:true}),crea:vivir}};
// la de tormenta no va en la fila: sale sola cuando el mar te devuelve, y se puede elegir en la portada
export const ORDEN=Object.keys(CAPS).filter(n=>n!=='temporal'&&n!=='vivir'/* [obra] */),MOMENTOS=Object.keys(CAPS);
// pruebas sueltas: se eligen en la portada y no tocan la partida
export const PRUEBAS=['lanza'];CAPS.lanza={nombre:'Prueba: la primera lanza',linea:'',prueba:true,sitio:c=>loma({calidad:c}),crea:lanza_};
