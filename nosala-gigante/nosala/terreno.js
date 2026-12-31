// La playa: una función de altura, igual para el dibujo, el agua y los pies. No toca la pantalla (corre también en Node).
export const ALTA=.72,BAJA=-2.1;
export const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},lp=(a,b,t)=>a+(b-a)*t;
const hs=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);let f=x-i,g=z-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return lp(lp(hs(i,j),hs(i+1,j),f),lp(hs(i,j+1),hs(i+1,j+1),f),g)};
export const fb=(x,z,o=5)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vn(x,z);x=x*2.03+1.7;z=z*2.03+4.1;a*=.5}return s};
const PF=[[-900,-30],[-300,-14],[-120,-6.5],[-70,-3.7],[-52,-2.75],[-40,-2.3],[-28,-1.85],[-19,-1.35],[-12,-.62],[-7,.15],[-3,.82],[1,1.12],[6,1.42],[10,1.9],[14,3.1],[18,4.7],[21,5.35],[26,4.7],[60,6.5],[140,12],[900,20]];
const lin=z=>{for(let i=1;i<PF.length;i++)if(z<PF[i][0])return lp(PF[i-1][1],PF[i][1],(z-PF[i-1][0])/(PF[i][0]-PF[i-1][0]));return 20};
const perf=z=>(lin(z-3)+lin(z-1.5)+lin(z)*2+lin(z+1.5)+lin(z+3))/6;
const playa=(x,z)=>{const zz=z-x*x*.0022+2.6*Math.sin(x*.052+.7);return perf(zz)+(fb(x*.09,z*.13)-.5)*(.30+1.3*ss(9,20,zz))+(fb(x*.55,z*.5,3)-.5)*(.07+.16*ss(8,16,zz))};
// el sitio donde se anda: la playa, salvo que se elija otro (loma.js)
let suelo=playa;export const usa=f=>{suelo=f||playa},pisado=()=>suelo;export const alt=(x,z)=>suelo(x,z);
