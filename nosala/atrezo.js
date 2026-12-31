// Lo que cada capítulo pone en su sitio, hecho antes de que empiece: así sus dibujantes ya están pedidos y lo que más tarda (el cíclope, el viejo) espera entre bastidores.
//   cada pieza es async (M,cede,lee) → cosas que se quitan después. Si lleva «n», con una vez en toda la partida basta: sus dibujantes ya no se tiran (cambio.js). Lo que se guarda en M.previo lo coge el capítulo tal cual.
import {armario,LLEVA} from './ropa.js';import {objetos,forros} from './objetos.js';import {bicho} from './bicho.js';import {viejo} from './viejo.js';import {armas} from './arco.js';import {trapo} from './trapo.js';import {lumbre} from './lumbre.js';import {tablilla} from './tablilla.js';import {guia} from './guia.js';import {brillo} from './pasea.js';import {piezasDe} from './piezas.js';import {astillas} from './vuela.js';import {Mesh} from 'three';
const una=(n,f)=>Object.assign(f,{n});
export const soldado=L=>una('soldado '+L,async(M,cede,lee)=>{const R=await cede.a(armario(M.motor||M,lee).catch(x=>{(M.motor||M).armario=null;throw x}))/* si falló, que se pueda volver a pedir */,so=M.soldado();/* el armario es del motor, no del sitio: si no, se quedaría con el primero para siempre */so.desarma();await cede();if(L!=='barco')await cede.a(Promise.all(['sigilo.json','sigilo.bin'].map(lee)));/* los movimientos de tumbarse, ya leídos */R.viste(so,LLEVA[L]);await cede();if(L!=='barco')forros(so);return so.o});
export const cosas=una('cosas',async M=>{const O=objetos(M),a=O.haz_('rama').o,g=a.children[0].geometry;return[a,...O.MA.map(m=>{const o=new Mesh(g,m);o.castShadow=o.receiveShadow=true;return o})]});
/** [obra] lo que se fabrica: la hoja de ocho pieles, su material y las astillas */
export const obra=una('obra',async(M,cede,lee)=>{const P=await piezasDe(M,lee,cede),n=M.e.children.length;await cede();astillas(M);return[P.haz('rama',0).o,...M.e.children.slice(n)]});
export const fuegos=una('fuegos',async M=>{const n=M.e.children.length,l=lumbre({...M,VIE:M.VIE});l.hoguera(0,-300);return M.e.children.slice(n)});
/** el viento que guía: sus dos dibujantes cambian con el sitio y la hora, por eso no lleva nombre */
export const viento=async M=>{const n=M.e.children.length;guia(M,null,{meta:()=>null});return M.e.children.slice(n)};
/** del pozo a la peña: la tinaja, lo que se derrama, las chinas y el viento que guía (camina.js). Se piden aparte: solo hacen falta en la isla */
export const tinaja_=async M=>{const n=M.e.children.length;(await import('./camina.js')).atrezo(M);brillo(M);guia(M,null,{meta:()=>null});return M.e.children.slice(n)};
export const arcos=una('arcos',async M=>{const a=armas(M);return[a.arco().o,a.flecha(),a.piedra(),a.roca()]});
export const tela=una('tela',async M=>trapo(M,0,-300)?.o);
export const ciclope=async(M,cede,lee)=>{M.previo={...M.previo,ciclope:await cede.a(bicho(M,lee,'ciclope',{tex:M.movil?.5:1}))}};
export const viejo_=async(M,cede,lee)=>{M.previo={...M.previo,viejo:await cede.a(viejo(M,lee))}};
export const tabla=una('tabla',async M=>{const n=M.e.children.length;tablilla(M);return M.e.children.slice(n)});
