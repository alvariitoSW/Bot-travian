// Cosas hechas por partes: mango, cabeza y atadura. Solo cuentas, sin pantalla: qué se oye, si aguanta y qué pasa al usarla.
//   una lanza es {m:'remo',c:'hueso'|'bronce'|null,vu:vueltas de cuerda,ti:cuánto se apretó (0…1),mella:golpes que lleva}
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const VUELTAS=9,CABEZA={hueso:{n:'Hueso',oye:1.5,dura:2,hinca:.7},bronce:{n:'Clavo de bronce',oye:13,dura:9,hinca:1}};
export const lanza=()=>({m:'remo',c:null,vu:0,ti:0,mella:0});
/** 0 = se cae sola … 1 = no se mueve. Hacen falta vueltas y tirón; con una sola de las dos cosas no basta */
export const firme=o=>o.c?ss(1.2,6,o.vu)*(.25+.75*ss(.10,.60,o.ti)):0;
/** a cuántos metros se oye al moverla. La cuerda bien puesta calla el metal */
export const oye=o=>o.c?CABEZA[o.c].oye*(1-.66*ss(4,VUELTAS,o.vu)*ss(.25,.7,o.ti)):0;
/** se tira contra algo duro: 'suelta' (la atadura no aguanta), 'parte' (la cabeza se rompe) o 'clava' */
export const golpea=o=>{if(!o.c)return'nada';if(firme(o)<.42){o.vu=0;o.ti=0;return'suelta'}o.mella++;if(o.mella>CABEZA[o.c].dura){o.c=null;o.vu=o.ti=o.mella=0;return'parte'}/* cada golpe afloja un poco */o.ti=cl(o.ti-.10);return'clava'};
/** tirar de la cuerda: se pasa si la fuerza llega a 1; con pocas vueltas, salta antes */
export const salta=(o,f)=>f>=lerp_(.80,1,ss(2,6,o.vu));const lerp_=(a,b,t)=>a+(b-a)*t;
/** deshacer no cuesta: devuelve la cabeza y la cuerda */
export const desmonta=o=>{const c=o.c;o.c=null;o.vu=o.ti=0;return c};
