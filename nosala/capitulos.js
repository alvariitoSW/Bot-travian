// Los capítulos de la primera parte, en orden. donde(E) dice qué sitio es (mismo nombre, mismo sitio); sitio(calidad,E), cómo se levanta; atrezo, lo que pondrá el capítulo, para que sus dibujantes estén antes;
// luego(E), qué viene después: se va haciendo mientras se juega este. crea, qué se juega; det, hasta dónde puede subir la hierba. «linea» se lee al entrar, encima de la imagen;
// sera(E), si lo que viene es el mismo capítulo con otra hora (vivir), cómo estará la partida para entonces.
// tapa, lo que se ve si hay que esperar (tapa.js), y «mientras», su frase cuando el capítulo no tiene la suya.
import {loma} from './loma.js';import {barco} from './barco.js';import {tormenta} from './tormenta.js';import {orilla} from './cap-orilla.js';import {tarde} from './cap-tarde.js';import {noche} from './cap-noche.js';import {alba} from './cap-alba.js';import {lanza_} from './cap-lanza.js';import {vivir} from './cap-vivir.js';import {LID} from './cap-lid.js';import {JANTO} from './cap-janto.js';import {COCO} from './cap-coco.js';import {soldado,obra,cosas,fuegos,ciclope,viejo_,arcos,tela,tabla,viento,tinaja_} from './atrezo.js';
// cada vez que el mar te devuelve, la playa es otra: otro sitio, otros restos y otra luz
const HORAS=['manana','ocaso','alba'],hora=E=>HORAS[(E?.vueltas||0)%HORAS.length],semilla=E=>1+(E?.vueltas||0),luz=E=>E?.vivir?.noche?'noche':(E?.vivir?.dia||1)%3===0?'ocaso':'manana'/* [obra] */;
export const CAPS={
 tormenta:{nombre:'La tormenta',tapa:'mar',linea:'325 a. C. Una nave de Nearco, camino de Persia.',donde:()=>'barco',sitio:c=>barco({calidad:c}),atrezo:[soldado('barco')],luego:()=>'orilla',crea:tormenta},
 orilla:{nombre:'La orilla',tapa:'agua',mientras:'El mar te lleva.',linea:'',det:.6,donde:E=>'cala '+hora(E)+' '+semilla(E),sitio:(c,E)=>loma({calidad:c,lugar:'cala',hora:hora(E),semilla:semilla(E),fuego:true}),atrezo:[soldado('isla'),cosas,obra,fuegos,viento],luego:()=>'tarde',dia:true,crea:orilla},
 tarde:{nombre:'La tarde',tapa:'hojas',linea:'El camino sube hasta un árbol.',donde:()=>'loma tarde',sitio:c=>loma({calidad:c,fuego:true}),atrezo:[soldado('isla'),cosas,obra,fuegos,viento,arcos,tela,ciclope,viejo_],luego:()=>'noche',dia:true,crea:tarde},
 noche:{nombre:'La noche',tapa:'fuego',mientras:'Se hace de noche.',linea:'',donde:()=>'loma noche',sitio:c=>loma({calidad:c,noche:true}),atrezo:[soldado('isla'),cosas,fuegos,arcos,tela,tabla,ciclope],luego:()=>'alba',crea:noche},
 temporal:{nombre:'La noche de tormenta',tapa:'mar',linea:'El mar viene a por él.',sigue:'alba',donde:()=>'loma noche',sitio:c=>loma({calidad:c,noche:true}),atrezo:[soldado('isla'),cosas,fuegos,arcos,tela,tabla,ciclope],luego:()=>'alba',crea:X=>noche(X,{tormenta:true})},
 // (con fuego, aunque no lo haya: así lleva las mismas luces que los demás y el soldado no estrena dibujantes)
 alba:{nombre:'El alba',tapa:'agua alba',linea:'Amanece.',det:.6,donde:()=>'cala alba 0',sitio:c=>loma({calidad:c,lugar:'cala',hora:'alba',fuego:true}),atrezo:[soldado('isla'),cosas,viento],luego:()=>null,crea:alba},
 // [obra] suelto, sin final, y con su propia partida (aparte): de día y de noche, la misma playa
 vivir:{nombre:'Vivir en la playa',tapa:'agua',mientras:'Un día más.',linea:'',det:.6,aparte:'vivir',donde:E=>'cala '+luz(E)+' 1',sitio:(c,E)=>loma({calidad:c,lugar:'cala',hora:luz(E),fuego:true}),atrezo:[soldado('isla'),cosas,obra,fuegos],luego:()=>'vivir',sera:E=>{const v=E.vivir||{},n=!v.noche;return{...E,vivir:{...v,noche:n?1:0,dia:(v.dia||1)+(n?0:1)}}},dia:true,crea:vivir},
 // suelta y con los ojos del soldado: ni toca la partida ni va en la fila
 lid:LID,
 // sueltos también, y desde detrás: el caballo en la loma y el cocodrilo en la cala
 janto:JANTO,
 cocodrilo:COCO};
// la de tormenta no va en la fila: sale sola cuando el mar te devuelve, y se puede elegir en la portada
export const ORDEN=Object.keys(CAPS).filter(n=>!['temporal','vivir'/* [obra] */,'lid','janto','cocodrilo'].includes(n)),MOMENTOS=Object.keys(CAPS);
// pruebas sueltas: se eligen en la portada y no tocan la partida
export const PRUEBAS=['lanza'];CAPS.lanza={nombre:'Prueba: la primera lanza',tapa:'hojas',linea:'',prueba:true,donde:()=>'loma ocaso',sitio:c=>loma({calidad:c}),atrezo:[soldado('isla')],luego:()=>null,crea:lanza_};
// la isla entera, por trozos (mundo.js) y con su aspecto (isla-bella.js); con ?gris, la de bultos, casas y gente (isla-gris.js)
PRUEBAS.push('isla');const GRIS=/[?&]gris/.test(globalThis.location?.search||''),P_=k=>new URLSearchParams(globalThis.location?.search||'').get(k);
CAPS.isla={nombre:'Prueba: la isla entera',tapa:'hojas',linea:'',prueba:true,donde:()=>'isla'+(GRIS?' gris':' '+(P_('hora')||'')),sitio:c=>GRIS?async X=>(await import('./isla-gris.js')).isla({calidad:c,base:P_('mundo')||'isla'})(X):Object.assign(async X=>(await import('./isla-bella.js')).isla({calidad:c})(X),{losas:['tie_n','yer_n','roc_n','arn_n','cor_n']}),atrezo:[soldado('isla')],luego:()=>null,crea:async X=>(await import('./cap-isla.js')).isla_(X)};
// el tramo que se juega entero: del pozo a la cima con la tinaja. Sale en «Ir a un momento»; no toca la partida de la historia y guarda sus sendas aparte (cap-isla.js)
MOMENTOS.push('tramo');CAPS.tramo={...CAPS.isla,nombre:'Del pozo a la peña',linea:'El agua está abajo. La cima, arriba.',donde:()=>'isla '+(P_('hora')||''),sitio:c=>Object.assign(async X=>(await import('./isla-bella.js')).isla({calidad:c,ini:[137.5,99.4]})(X),{losas:['tie_n','yer_n','roc_n','arn_n','cor_n']}),atrezo:[soldado('isla'),tinaja_],crea:async X=>(await import('./cap-isla.js')).isla_(X,{tramo:true})};
