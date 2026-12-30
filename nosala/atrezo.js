// Lo que cada capítulo pone en su sitio, hecho antes de que empiece: así sus dibujantes ya están pedidos y lo que más tarda (el cíclope, el viejo) espera entre bastidores.
//   cada pieza es async (M,cede,lee) → cosas que se quitan después. Si lleva «n», con una vez en toda la partida basta: sus dibujantes ya no se tiran (cambio.js). Lo que se guarda en M.previo lo coge el capítulo tal cual.
import {armario,LLEVA} from './ropa.js';import {objetos,forros} from './objetos.js';import {bicho} from './bicho.js';import {viejo} from './viejo.js';import {armas} from './arco.js';import {trapo} from './trapo.js';import {lumbre} from './lumbre.js';import {COSAS} from './cosas.js';
const una=(n,f)=>Object.assign(f,{n});
export const soldado=L=>una('soldado '+L,async(M,cede,lee)=>{const R=await cede.a(armario(M.motor||M,lee)),so=M.soldado();/* el armario es del motor, no del sitio: si no, se quedaría con el primero para siempre */so.desarma();await cede();R.viste(so,LLEVA[L]);await cede();if(L!=='barco')forros(so);return so.o});
export const cosas=una('cosas',async M=>{const O=objetos(M),v=new Set(),L=[];for(const k in COSAS){if(v.size>2)break;try{const o=O.haz_(k).o,n=v.size;for(const a of o.children)if(O.MA.includes(a.material))v.add(a.material);if(v.size>n)L.push(o)}catch{}}return L});
export const fuegos=una('fuegos',async M=>{const n=M.e.children.length,l=lumbre({...M,VIE:M.VIE});l.hoguera(0,-300);return M.e.children.slice(n)});
export const arcos=una('arcos',async M=>{const a=armas(M);return[a.arco().o,a.flecha(),a.piedra(),a.roca()]});
export const tela=una('tela',async M=>trapo(M,0,-300)?.o);
export const ciclope=async(M,cede,lee)=>{M.previo={...M.previo,ciclope:await cede.a(bicho(M,lee,'ciclope',{tex:M.movil?.5:1}))}};
export const viejo_=async(M,cede,lee)=>{M.previo={...M.previo,viejo:await cede.a(viejo(M,lee))}};
