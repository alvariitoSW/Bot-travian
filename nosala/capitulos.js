// Los capítulos de la primera parte, en orden. sitio(calidad) dice qué se carga; crea, qué se juega; det, hasta dónde puede subir la hierba. «linea» se lee mientras carga.
import {loma} from './loma.js';import {barco} from './barco.js';import {tormenta} from './tormenta.js';import {orilla} from './cap-orilla.js';import {tarde} from './cap-tarde.js';import {noche} from './cap-noche.js';import {alba} from './cap-alba.js';import {lanza_} from './cap-lanza.js';
// cada vez que el mar te devuelve, la playa es otra: otro sitio, otros restos y otra luz
const HORAS=['manana','ocaso','alba'];
export const CAPS={
 tormenta:{nombre:'La tormenta',linea:'325 a. C. Una nave de Nearco, camino de Persia.',sitio:c=>barco({calidad:c}),crea:tormenta},
 orilla:{nombre:'La orilla',linea:'',det:.6,sitio:(c,E)=>loma({calidad:c,lugar:'cala',hora:HORAS[(E?.vueltas||0)%HORAS.length],semilla:1+(E?.vueltas||0),fuego:true}),crea:orilla},
 tarde:{nombre:'La tarde',linea:'El camino sube hasta un árbol.',sitio:c=>loma({calidad:c,fuego:true}),crea:tarde},
 noche:{nombre:'La noche',linea:'',sitio:c=>loma({calidad:c,noche:true}),crea:noche},
 temporal:{nombre:'La noche de tormenta',linea:'El mar viene a por él.',sigue:'alba',sitio:c=>loma({calidad:c,noche:true}),crea:X=>noche(X,{tormenta:true})},
 alba:{nombre:'El alba',linea:'Amanece.',det:.6,sitio:c=>loma({calidad:c,lugar:'cala',hora:'alba'}),crea:alba}};
// la de tormenta no va en la fila: sale sola cuando el mar te devuelve, y se puede elegir en la portada
export const ORDEN=Object.keys(CAPS).filter(n=>n!=='temporal'),MOMENTOS=Object.keys(CAPS);
// pruebas sueltas: se eligen en la portada y no tocan la partida
export const PRUEBAS=['lanza'];CAPS.lanza={nombre:'Prueba: la primera lanza',linea:'',prueba:true,sitio:c=>loma({calidad:c}),crea:lanza_};
PRUEBAS.push('isla');CAPS.isla={nombre:'Prueba: la isla entera',linea:'',prueba:true,sitio:c=>/[?&]gris/.test(globalThis.location?.search||'')?async X=>(await import('./isla-gris.js')).isla({calidad:c})(X):Object.assign(async X=>(await import('./isla-bella.js')).isla({calidad:c})(X),{losas:['tie_n','yer_n','roc_n','arn_n','cor_n']}),crea:async X=>(await import('./cap-isla.js')).isla_(X)};
