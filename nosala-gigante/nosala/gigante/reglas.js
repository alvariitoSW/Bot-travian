// LAS REGLAS del primer gigante, sin pantalla (corre en Node): por dónde vas, cuándo te agarras a una escala, qué hora es, qué pisa el pie, cuánto duele una caída y qué pasa una sola vez.
import {RUTA,ESCALAS,LARGA,MIRADOR,OJO,MANO,CALA,NIVEL,punto} from './ruta.js';
const {hypot,sin,cos,atan2,min,max,abs}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},ang=a=>atan2(sin(a),cos(a));
/** los sitios, por el punto de la ruta en que empiezan: cómo de lejos va la cámara, cuánto se echa a un lado y cuánto mira hacia abajo (null: como quiera ella) */
export const SITIOS=[['despiertas',{k:'playa',d:4.3}],['descansillo 1',{k:'andamio',d:3.3}],['lo alto del andamio',{k:'cintura',d:3.7}],['boca del pasadizo',{k:'pasadizo',d:2.7}],['sale al mar',{k:'terraza',d:3.8}],['torre, abajo',{k:'torre',d:3.2}],['puerta de la calle',{k:'calle',d:3.1}],['soportal',{k:'soportal',d:2.8}],['arranque del mirador',{k:'mirador',d:4.4}],['baja al brazo',{k:'brazo',d:4.5}],['la mano',{k:'mano',d:4.3}],['el pescante',{k:'pescante',d:3.7,pit:.50}],['playa otra vez',{k:'vuelta',d:4.3}]].map(([n,o])=>({n,i:RUTA.findIndex(q=>q.n===n),...o}));
/** la altura del sol según lo andado: −0,55, media tarde · 0,42 en el mirador, a punto de ponerse · 0,66 al final, con la última luz. Entre un punto y otro, recta: nunca da un salto */
export const SOL=[[0,-.55],[punto('lo alto del andamio').m,-.40],[punto('torre, abajo').m,-.15],[punto('la escala larga').m,.16],[punto('mirador').m,.42],[punto('la mano').m,.52],[punto('fin del lazo').m,.66]];
export const solEn=m=>{for(let i=1;i<SOL.length;i++)if(m<=SOL[i][0]){const[a,b]=SOL[i-1],[c,d]=SOL[i];return b+(d-b)*cl((m-a)/(c-a))}return SOL.at(-1)[1]};
/** lo más deprisa que se mueve el sol, por segundo: aunque corras, no se le ve correr */export const PRISA=.014;
/** cuánto duele: hasta 1,2 m, nada; hasta 3,5, cae rodando y se levanta; más, un fundido corto y otra vez en el último descansillo. Nunca una derrota */
export const caida=h=>h<=1.2?'nada':h<=3.5?'rueda':'vuelve';
/** a qué suena: el andamio, las rampas y el pescante, a madera; lo demás de la obra, a piedra */
export const pisa=(x,y,z,obra)=>!obra?(y>20?'cesped':null):y>3&&y<23||y<30&&x>143&&x<153&&abs(z-254.5)<3?'madera':x>117&&x<150&&y>21&&y<29.3&&z<271?'madera':'roca';
/** ¿se agarra? p={x,y,z}, d=[ox,oz] hacia dónde empuja (de módulo 1, o 0,0) → {e,desde} o null. hay(e): si esa escala está */
export function agarra(p,d,hay=()=>true){if(hypot(d[0],d[1])<.05)return null;for(const e of ESCALAS){if(!hay(e))continue;const X=sin(e.mira),Z=cos(e.mira);
  {const dx=p.x-e.entra[0],dz=p.z-e.entra[2],de=dx*X+dz*Z,la=dx*Z-dz*X;if(abs(p.y-e.entra[1])<1.3&&de>-.65&&de<.5&&abs(la)<.55&&d[0]*X+d[1]*Z>.62)return{e,desde:'abajo'}}
  {const dx=p.x-e.sale[0],dz=p.z-e.sale[2],de=dx*X+dz*Z,la=dx*Z-dz*X;if(abs(p.y-e.sale[1])<.7&&de>-.6&&de<.75&&abs(la)<.6&&d[0]*X+d[1]*Z<-.62)return{e,desde:'arriba'}}}return null}
/** lo que quieren las manos en la escala. La tecla con la que se agarró sigue valiendo para lo mismo hasta que se suelte: quien entra desde arriba empujando «adelante» baja, y no rebota */
export function mando(){let de=0,fi=null;const l=(x,z)=>hypot(x,z);return{/** x,z: el mando, −1…1 (z, adelante) */entra(x,z,desde){fi=l(x,z)>.05?[x/l(x,z),z/l(x,z)]:null;de=desde==='abajo'?1:-1},quiere(x,z){const q=l(x,z);if(fi&&(q<.12||(x*fi[0]+z*fi[1])/q<.7))fi=null;return fi?de*cl(q,.6,1):abs(z)<.12?0:Math.sign(z)*cl(abs(z),.35,1)}}}
/** tras soltarse, no se vuelve a agarrar hasta que afloje o tuerza: si no, rebotaría en la misma escala */
export function tregua(){let d=null;return{pon(x,z){d=hypot(x,z)>.05?[x,z]:null},/** ¿puede? */puede(x,z){if(!d)return true;const l=hypot(x,z);if(l<.05||(x*d[0]+z*d[1])/(l*hypot(...d))<.35)d=null;return!d}}}
/** por dónde va: el punto más cercano de la ruta a su altura. m = metros; i = el índice más lejano alcanzado; aqui = el de ahora */
export function camino(){const q={i:0,aqui:0,m:0,ultimo:RUTA[0].p,/** */paso(x,y,z){let b=-1,d=3.2;for(let k=0;k<RUTA.length;k++){const[a,h,c]=RUTA[k].p,l=hypot(a-x,c-z)+abs(h-y)*1.6;if(l<d){d=l;b=k}}if(b<0)return q;q.aqui=b;/* el final de la vuelta cae en la misma playa del principio: solo cuenta si ya se ha pasado por la mano */if(b>q.i&&(b-q.i<9||q.i>30)&&!(b>=RUTA.length-2&&q.i<RUTA.length-8))q.i=b;q.m=RUTA[q.i].m;return q},
  /** apunta dónde caer si algo sale mal: el último sitio llano pisado con firmeza */firme(x,y,z){q.ultimo=[x,y,z]}};return q}
export const sitioDe=i=>{let s=SITIOS[0];for(const q of SITIOS)if(q.i>=0&&i>=q.i)s=q;return s};
/** hacia dónde sigue el camino: el rumbo a un punto unos seis metros por delante, sin saltarse una escala. null, si ya no sigue */
export const rumbo=(i,x,z,le=6)=>{let[a,,b]=[x,0,z],q=le;for(let k=i+1;k<RUTA.length;k++){const o=RUTA[k];if(o.e)break;const l=hypot(o.p[0]-a,o.p[2]-b);if(l>=q){a+=(o.p[0]-a)*q/l;b+=(o.p[2]-b)*q/l;q=0;break}a=o.p[0];b=o.p[2];q-=l}return hypot(a-x,b-z)<.8?null:atan2(a-x,b-z)};
/** lo que se ve y se oye según la altura: el viento crece, el mar se aleja */
export const viento=(y,ra)=>cl(.12+.34*ss(4,46,y)+(.35+.35*ss(10,46,y))*ra),mar=y=>.05+.75*(1-ss(1,40,y))**1.3;
/** el mar de este capítulo: dentro de la cala, NIVEL; fuera, el de siempre */
export const agua=(x,z,t,vuelta)=>{const f=CALA.funde,d=max(CALA.x0-x,x-CALA.x1,CALA.z0-z,z-CALA.z1,0),k=1-ss(0,f,d);return k<=0?.05:.05+(NIVEL(t,vuelta)-.05)*k};
/** hasta que cuelgas la escala, la playa acaba en las rocas de poniente y lo alto del acantilado, a treinta metros de la mano: no hay a dónde ir. Después, la isla entera */
export const cerrado=(x,y,z,libre)=>/* el repecho detrás de la escala larga: se subía y no se bajaba */x>138&&x<147&&z>247&&z<256.5&&y>2.75&&y<9||!libre&&(y<14?x<91||z<232:hypot(x-MANO.p[0],z-MANO.p[2])>34);
/** peñas que no se ponen: tapaban la salida al pie de la escala larga */export const sinPena=(x,z)=>(x-143)**2+(z-254.6)**2<9;
/** lo que pasa una sola vez. paso({i,y,nivel,sube,llevas,colgada}) → lista de nombres, en cuanto toca */
export function sucesos(){const ya=new Set(),k=n=>RUTA.findIndex(q=>q.n===n),I={aves:k('cabo este'),ojo:k('soportal'),mira:k('mirador')};return{ya,paso(o){const L=[],da=(n,v)=>{if(v&&!ya.has(n)){ya.add(n);L.push(n)}};da('aves',o.i>=I.aves);/* el mar se lleva la escala de abajo cuando la cubre y ya nadie la usa */da('arranca',o.i>=4&&o.y>10&&o.nivel>1.15&&!o.sube);da('ojo',o.i>=I.ojo);da('mira',o.i>=I.mira&&hypot(o.x-MIRADOR.p[0],o.z-MIRADOR.p[2])<MIRADOR.r&&abs(o.y-MIRADOR.p[1])<1);return L}}}
/** un gemido hondo de la piedra, muy de vez en cuando: entre 45 y 100 segundos, y nunca en la playa ni en una escala */
export function gemido(az=Math.random){let t=38;return(dt,y,sube)=>{if(y<18||sube)return false;if((t-=dt)>0)return false;t=45+55*az();return true}}
/** cómo acaba: 'mar', por la escala y de vuelta en la arena; null, sigue libre */
export const final=(colgada,x,y,z)=>{if(!colgada||y>5)return null;const f=RUTA.at(-1).p;return hypot(x-f[0],z-f[2])<5||x<137?'mar':null};
export {RUTA,ESCALAS,LARGA,MIRADOR,OJO,MANO,punto,cl,ss,ang};
