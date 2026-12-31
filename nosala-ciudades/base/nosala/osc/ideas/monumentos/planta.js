// LOS TRES MONUMENTOS puestos en la isla grande. ?mon=columna|torana|mausoleo · &ciu=monte|hoja|fam las ciudades nuevas que se ponen (coma) · &niebla=0..1
import * as P from './plano.js';import {SITIO,talla,aLocal} from './sitio.js';import * as GR from '../griego/forma.js';import * as IC from '../indio/campo.js';import * as FA from './fam.js';import {hierba as GH} from './grk_hierba.js';import {cuela} from './sillar.js';import {L,VERDE} from './puesto.json.js';
const q=typeof location!=='undefined'?new URLSearchParams(location.search):new Map(),mon=q.get('mon')||'columna',nb=+(q.get('niebla')??1);
if(typeof WebGL2RenderingContext!=='undefined')cuela(nb===1?[]:[['.00095+.0034*exp(-y*.040)',(.00095*nb).toFixed(6)+'+'+(.0034*nb).toFixed(6)+'*exp(-y*.040)'],['.00055+.0021*exp(-y*.040)',(.00055*nb).toFixed(6)+'+'+(.0021*nb).toFixed(6)+'*exp(-y*.040)']]);
import * as IS from '../../../nosala-isla.js';IS.VISTA.ciudad=false;IS.CIUDAD.x0=IS.CIUDAD.x1=IS.CIUDAD.z0=IS.CIUDAD.z1=99999;IS.TORRE.x=99999;IS.MUELLE.x=99999;
const en=k=>{const s=SITIO[k];return{x:s.x,y:s.y,z:s.z,g:s.g}};
export const PLANTA=[];for(const o of L){const k=o.k;if(o.lejos?k===mon:k!==mon)continue;PLANTA.push({...o,...en(k),sinSombra:!!o.lejos})}
export const suelo=(x,z,y)=>talla(x,z,P.alza(x,z,y));
const S=SITIO[mon],V=typeof window!=='undefined',{hypot:H,abs,max,min}=Math;
// ── LA CIUDAD AL PIE ── ?ciu=monte,hoja,fam (por defecto, la suya) · ?ciu=0 ninguna
const CI=(q.get('ciu')??{columna:'monte',torana:'hoja',mausoleo:'fam'}[mon]).split(','),hay=k=>CI.includes(k),DH=[684,70];
export const y_=(x,z)=>talla(x,z,P.alza(x,z,P.crudo(x,z)));
/** ¿pisa un monumento? r: lo que ocupa la pieza */
export const pisa=(x,z,r=1,alta=false)=>{for(const k in SITIO){const s=SITIO[k];if(H(x-s.x,z-s.z)>50)continue;const[X,Z]=aLocal(k,x,z),en=(a,b,c,d,m=r)=>X>a-m&&X<b+m&&Z>c-m&&Z<d+m;
 if(k==='columna'&&(en(-6.7,6.7,-6.7,6.7)||en(-20,-6,-1.8,1.8)||en(5.5,13,-1.5,5)))return true;if(k==='mausoleo'&&(en(-18,18,-14.5,14.5)||en(12,30,-6,16)))return true;
 if(k==='torana'&&(en(-13,-2.9,-3.2,8.2)||en(2.9,9.5,-3.2,3.2)||en(6,11.6,3,8)||alta&&(en(-15.5,15.5,-3.5,3.5)||H(X+14,Z-5.6)<4)))return true}return false};
export const hierba=(x,z,g)=>{const y=y_(x,z);if(y<1.6)return-1;const n=Math.sin(x*.11+Math.sin(z*.07)*2)*Math.sin(z*.13+x*.03);let h=max(g>-.9?g:.2,.30+.55*n);if(hay('monte')&&x<760){h=GH(x,z,h);const d=H(x-SITIO.columna.x,z-SITIO.columna.z);if(d<19)h=min(h,-.55+.25*n+max(0,d-15)*.2)}else if(hay('hoja')&&H(x-1252,z-224)<260)h=IC.hierba(x-DH[0],z-DH[1],h);else if(hay('fam')&&H(x-1308,z+268)<260)h=FA.hierba(x,z,h);const pi=pisa(x,z,.2)?-1:pisa(x,z,1.4)?-.35:9;return min(h,pi)};
export const senda=(x,z)=>hay('hoja')&&H(x-1252,z-224)<260?IC.senda(x-DH[0],z-DH[1]):99;
export const RAICES=(VERDE[mon]?.raices)||[],HIEDRAS=(VERDE[mon]?.hiedras)||[],ARBOLES=[...(VERDE[mon]?.arboles)||[]];
if(hay('monte'))for(const[t,u,v,h]of[['higuera',47,19,3.6],['seco',20,-15,4.6],['higuera',63,-13.5,3.8],['taray',88,15,2.4],['higuera',-20,20,4.2],['acacia',-30,-20,5],['higuera',70,16,3.2]]){const[x,z]=GR.xz(u,v);if(!pisa(x,z,3))ARBOLES.push({t,x,z,h,det:.9})}
if(hay('fam'))for(const[t,a,b,h]of[['higuera',540,150,4],['seco',596,100,5],['acacia',620,140,5],['higuera',560,190,3.8],['taray',610,80,2.6]]){const[x,z]=P.mundo('familias',a,b);if(!pisa(x,z,4))ARBOLES.push({t,x,z,h,det:.8})}
if(V){import('../../../sitio7.js').then(m=>{const I=m.ISLA5;I.lejos.splice(0,3,-200,-950,1900);I.anillos=()=>[S.x,S.z,1.0,1024,330,R=>R<165?1.0:R<280?1+(R-165)*.05:R*.028]});
 import('../../../lleno.js').then(LL=>{for(let i=LL.ARBOLES.length;i--;){const a=LL.ARBOLES[i];if(H(a.x-S.x,a.z-S.z)<34||hay('hoja')&&IC.quitaArbol(a.x-DH[0],a.z-DH[1])||hay('fam')&&H(a.x-1308,a.z+268)<130)LL.ARBOLES.splice(i,1)}});
 const js=async u=>(await fetch(new URL(u,import.meta.url)+'?'+Date.now())).json(),hora=q.get('hora')||'manana',SOL={oro:[.47,.172,.86],ocaso:[-.47,.172,-.86],manana:[.47,.357,.86]}[hora]||[-.47,.172,-.86];
 const pon=async A=>{const mas=[];for(const o of A.e.children)if(o.isMesh&&!o.isInstancedMesh&&o.geometry.attributes.qR){const s=o.geometry.boundingSphere;if(s&&H(s.center.x-S.x,s.center.z-S.z)<30&&s.radius<60)mas.push(o)}console.log('monumento',mas.length,'mallas');
  let mio=null;
  if(hay('monte')||hay('fam')){const PU={L:[],OLIVOS:[],PARRAS:[],MATAS:[]};
   if(hay('monte')){const p=await js('../griego/puestas.json');let qu=0;for(const o of p.L){const g=/casa|bancal|torre|estoa|templo/.test(o[0])?4.2:1.2;const dc=H(o[1]-SITIO.columna.x,o[3]-SITIO.columna.z);if(dc<26&&(pisa(o[1],o[3],g)||g>4&&dc<18.5||abs(y_(o[1],o[3])-o[2])>1.1&&o[0]!=='bancal'))qu++;else PU.L.push(o)}for(const k of['OLIVOS','PARRAS','MATAS'])PU[k]=p[k].filter(o=>!pisa(o[0],o[1],1.6)&&(k==='OLIVOS'||H(o[0]-SITIO.columna.x,o[1]-SITIO.columna.z)>19));console.log('quitadas junto a la columna',qu)}
   if(hay('fam')){const F0=await js('../ciudad_c/planta.json'),f=FA.puestas(F0,P.GIRO?.familias??-50*Math.PI/180,(x,z,r)=>pisa(x,z,r+1.2),y_);PU.L.push(...f);console.log('familias',f.length,'piezas')}
   const G=await import('./grk.js');const c=hay('monte')&&mon!=='mausoleo'?{c1:[(S.x+GR.xz(40,8)[0])/2,(S.z+GR.xz(40,8)[1])/2],y:18}:{c1:[1301,-263],c2:[1308,-268],y:10};if(hay('monte')&&mon!=='columna')delete c.c1;await G.monta(A,GR,{PU,monte:hay('monte'),mas,libre:(x,z)=>H(x-SITIO.columna.x,z-SITIO.columna.z)<19,...c})}
  if(hay('hoja')){const p=await js('../indio/puesta.json');let qu=0;const PU={...p,mueve:[DH[0],0,DH[1]],piezas:[],agua:p.agua.slice(),cae:(p.cae||[]).slice(),caeI:(p.caeI||[]).slice()};for(const o of p.piezas){const x=o.x+DH[0],z=o.z+DH[1],al=/palmira|palma|cocot|pipal|banian|arbol|casa|torre|estupa/.test(o.n);if(pisa(x,z,al?2.2:.6,al))qu++;else PU.piezas.push({...o,x,z})}for(let i=0;i<PU.agua.length;i+=7){PU.agua[i]+=DH[0];PU.agua[i+2]+=DH[1]}for(let i=0;i<PU.cae.length;i+=11){PU.cae[i]+=DH[0];PU.cae[i+2]+=DH[1]}
   if(mon==='torana'||q.has('hilos'))(await import('./agua.js')).hilos(await js('./agua-torana.json'),PU);mio=await import('./ind.js');await mio.monta(A,PU);if(mon==='torana')window.IND.mas=mas;console.log('quitadas junto a la puerta',qu)}
  let ya=0,ya2=0;window.CIU={pon(lod=90){const M=window.M;if(mio){if(!ya){ya=1;console.log('parches',mio.parchea(M));mio.sombra(M,SOL,mon==='torana'?S.x-6:1252,mon==='torana'?S.z+2:224,mon==='torana'?88:130)}mio.reparte(M.cam,lod)}if(window.GRK&&!ya2){ya2=1;window.SO?.o.traverse(o=>{for(const m of[o.material].flat())if(m)(m.userData??={}).gk=1})}if(window.GRK)return window.GRK.pon()}}};
 let f_=null;Object.defineProperty(window,'E5',{configurable:true,set(f){f_=async A=>{await f(A);try{await pon(A)}catch(e){console.log('ERROR ciudad',e.stack)}}},get(){return f_}})}
