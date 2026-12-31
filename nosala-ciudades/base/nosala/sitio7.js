// La isla grande (v5) contada como la pide loma.js: mismas manos, otro sitio. Solo números.
import * as I from './nosala-isla.js';import {LOMA,CE_} from './isla.js';import {ss,lp,fb} from './terreno.js';
import * as PB_ from './osc/pob/planta.js';import {IDEA} from './osc/idea.js';
const PB=IDEA?{senda:IDEA.senda||(()=>99),poda:IDEA.hierba||((x,z,g)=>g)}:PB_;
const VE=typeof location==='undefined'||!location.search.includes('sin');I.VISTA.ciudad=VE;
const u=typeof location!=='undefined'?new URLSearchParams(location.search):new Map(),n=(k,d)=>+(u.get(k)??d);
const QN=n('qn',1280),QX=n('qx',150),QZ=n('qz',-210),QL=560,C=[n('cx',335),n('cz',-34)];
// el camino del pozo a la peña, y de ahí al llano
const CUR=[...I.CAMINOS.pozo,...I.CAMINOS.vigia,...I.CAMINOS.oeste,...I.CAMINOS.calzada];
const memo=f=>{const M=new Map();return(x,z)=>{const k=Math.round(x*50)*1e6+Math.round(z*50);let v=M.get(k);if(v===undefined){v=f(x,z);if(M.size<4e6)M.set(k,v)}return v}};
const PO=typeof location!=='undefined'&&u.get('ob')!=='0';
export const crudo=memo((x,z)=>PO&&Math.max(Math.abs(x-545),Math.abs(z+236))<15.4?-18:IDEA?.suelo?IDEA.suelo(x,z,I.crudo(x,z)):I.crudo(x,z));
export const ISLA5={...LOMA,astro:{...LOMA.astro,oro:[.47,.172,.86]},CUR,HITOS:[],camino:(x,z)=>Math.min(I.camino(x,z),PB.senda(x,z)),crudo,isla:crudo,borde:(x,z)=>{const y=crudo(x,z);return y<3?-5:Math.min(30,y*2)*(I.cuesta(x,z)>.6?0:1)},
 CE_:CE_.filter(c=>c.a+c.w<-90||c.b+c.f<-420),mata:(x,z)=>PB.poda(x,z,mata_(x,z)),QX,QZ,QL,QN,RES:QL/QN,lejos:[-600,-900,2000],marZ:0,claro:[C[0],C[1],60,220],humo:[7,9],aves:[[C[0]+90,C[1]+30],[540,60],[250,-60]].map(p=>p.map(v=>v.toFixed(1)).join()),
 HOGUERA:[467,130],casaV:(x,z)=>Math.hypot(x-C[0],z-C[1])<n('hr',125),anillos:()=>[C[0],C[1],.6,304,230,R=>R*.026]};
// el viento ha tapado trozos enteros de la ciudad con tierra y hierba: ahí no asoma nada. Las orillas de la ciudad, más
export const enterrado=memo((x,z)=>{const d=I.CIUDAD,o=Math.min(x-d.x0,d.x1-x,z-d.z0,d.z1-z);return ss(.545,.62,fb(x*.021+11,z*.021+5,3)+.16*ss(26,0,o)+(fb(x*.16,z*.16,2)-.375)*.10)});
export const ZONAS=(x,z)=>{ // qué suelo es: ciudad, cauce, peña pelada, casa por dentro
 const d=I.donde(x,z),q=I.cauce(x,z),y=crudo(x,z),dc=Math.max(I.CIUDAD.x0-x,x-I.CIUDAD.x1,I.CIUDAD.z0-z,z-I.CIUDAD.z1);
 return[VE*(1-.88*enterrado(x,z))*ss(16,-6,dc+(fb(x*.06,z*.06,3)-.45)*26),x>112&&y>.5?ss(3.4,1.2,q):0,ss(24,12,Math.hypot((x-322)*.8,z+24)+(fb(x*.12,z*.12,3)-.45)*16)*ss(42,46,y),!VE?0:d&&d.m==='casa'?1:d&&d.m==='plaza'?.8:0]};
const pie=(x,z)=>{const w=I.muro(x,z);if(w>=.5)return 0;const d=I.donde(x,z);if(!d||d.m!=="casa")return 0;return d.v>15&&d.u>2.6&&d.u<4.4||d.v>5&&d.v<7&&(d.u>7.6&&d.u<9||d.u>15&&d.u<16.4)||d.u>5&&d.u<7&&d.v>2.4&&d.v<4?0:.26+.2*fb(x*.4,z*.4,2)};
// una casa de cada tres conserva una esquina en pie, hasta cerca de 3 m: que la ciudad tenga dientes
const esq=(x,z,h)=>{const d=I.donde(x,z);if(!d||d.m!=='casa')return h;const r=Math.sin(d.i*12.9+d.j*78.2)*43758.5,q=r-Math.floor(r);if(q>.36)return h;const u=q<.09||q>.27?1:19,v=q<.18?1:15,l=Math.hypot(d.u-u,d.v-v);return h>0?Math.max(h,2.9*ss(8.5,1.5,l+(fb(x*.7,z*.7,2)-.375)*5)):h};
export const sobre=(x,z)=>{if(!VE)return 0;const h=esq(x,z,Math.max(I.ruina(x,z),pie(x,z))),d=I.donde(x,z);return d&&d.m==='casa'?Math.max(0,h-3.2*enterrado(x,z)):h};

const mata_=(x,z)=>{const en=enterrado(x,z),wx=VE?(fb(x*.21+3,z*.21,3)-.44)*6:0,wz=VE?(fb(x*.21+40,z*.21+9,3)-.44)*6:0,dd=VE&&I.donde(x,z);let g=dd?I.pasto(x+wx,z+wz):I.pasto(x,z);if(dd){if(g>.5)g=Math.min(g,1.25*ss(.24,.40,fb(x*.075+8,z*.075,3))-.28);g=lp(g,-.12+.95*ss(.52,.64,fb(x*.045+2,z*.045+7,3)),en);if(sobre(x,z)>.3)g=Math.min(g,-.6)}if(VE&&g>-.3&&g<.1){const d=I.donde(x,z);if(d&&(d.m==='casa'||d.m==='plaza'))g=Math.min(.3,-.62+1.9*ss(.34,.62,fb(x*.22+4,z*.22,3))*ss(1.4,.6,g))}const A=I.ALTO;if(!VE&&x>A.x0-46&&x<A.x1+46&&z>A.z0-46&&z<A.z1+46)g=Math.max(g,-.08);return g};
