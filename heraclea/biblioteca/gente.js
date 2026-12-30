// Quien anda por la sala: tú y los tres agentes. El cuerpo, el andar y la ropa son los del soldado de Nosala, sin armas ni armadura.
import * as T from 'three';import {armario} from '../../nosala/ropa.js';import {capa} from '../../nosala/capa.js';import {J} from '../../nosala/cuerpo.js';import {une,banco} from '../../nosala/mov.js';import {caminante} from '../../nosala/andar.js';import {LIBRE,camino,alt} from './sala.js';
const js=b=>JSON.parse(new TextDecoder().decode(b)),GES=['coge','tira','cae','levanta','sienta','alza'],ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
/** Un solo banco de movimientos para todos */
export async function pasos(M,lee){const[a,b,c,d,e,f]=await Promise.all(['mov.json','mov.bin','mov2.json','mov2.bin','ges.json','ges.bin'].map(lee));return banco(...une([[js(a),b],[js(c),d,t=>t==='s'||t==='k'?t:null],[js(e),f,(t,n)=>GES.includes(n)?'G':null]]),M.D.ind.huesos)}
const NADA={pinta(){},paso(){},olvida(){}};
/** tinte: el color de la túnica · conCapa: solo la llevas tú */
export async function persona(M,B,lee,{x=0,z=0,g=0,tinte=null,pelo='#fff',conCapa=false}={}){
 const o=M.soldado();o.desarma();(await armario(M,lee)).viste(o,{casco:false,coraza:false,grebas:false,capa:true});
 if(tinte){const m=o.ropa.material,f=m.onBeforeCompile,c={value:new T.Color(tinte)},pe={value:new T.Color(pelo)};m.onBeforeCompile=s=>{f(s);s.uniforms.tinte=c;s.uniforms.pelo=pe;s.fragmentShader=s.fragmentShader.replace('uniform float moj;','uniform float moj;uniform vec3 tinte,pelo;').replace('if(vTi<.62)diffuseColor.rgb*=mix','if(vTi<.12)diffuseColor.rgb=tinte*(.62+.30*r3+.12*r2);else if(vTi<.38)diffuseColor.rgb*=pelo;if(vTi<.62)diffuseColor.rgb*=mix')};m.customProgramCacheKey=()=>'ropa-tinte'}
 const s=caminante(B,LIBRE,{x,z,g,armado:false,tela:false}),c=s.c;s.fuelle=1e9;c.vie=[.15,.1];const tela=conCapa?capa(c.E.C,alt):NADA,so=M.sombra(),cab=new T.Vector3();let R=[],fin=null,hacia=null,rapido=false,atasco=0,ux=x,uz=z;
 const P={o,s,c,get x(){return s.x},get z(){return s.z},get g(){return s.g},get anda(){return R.length>0},get resta(){let d=0,a=[s.x,s.z];for(const p of R){d+=Math.hypot(p[0]-a[0],p[1]-a[1]);a=p}return d},
  /** va hasta ahí rodeando lo que haya. al: hacia dónde mira al llegar */
  ve(x,z,{al=null,llega=null,corre=false}={}){R=camino(s.x,s.z,x,z);hacia=al;fin=llega;rapido=corre;atasco=0;if(!R.length){fin=null;s.encara=al??undefined;llega?.()}else s.encara=undefined;return R.length},
  para(){R=[];fin=null},salta(x,z,g){R=[];fin=null;s.pon(x,z,g);s.encara=g;tela.olvida()},manda:null,
  mira(p){s.mira=p?Math.atan2(p.x-s.x,p.z-s.z):null},
  paso(dt){let ox=0,oz=0,co=0;const m=P.manda;if(m){R=[];s.encara=undefined;[ox,oz,co]=m}
   else if(R.length){let[a,b]=R[0],d=Math.hypot(a-s.x,b-s.z);while(R.length>1&&d<.35){R.shift();[a,b]=R[0];d=Math.hypot(a-s.x,b-s.z)}const l=P.resta;if(l<.16||atasco>1.6){R=[];s.encara=hacia??undefined;const f=fin;fin=null;f?.()}else{ox=(a-s.x)/d;oz=(b-s.z)/d;co=rapido&&l>2.2?1:0;/* sin moverse un rato, se da por llegado */const v=Math.hypot(s.x-ux,s.z-uz)/Math.max(dt,1e-3);atasco=v<.12?atasco+dt:0}}
   ux=s.x;uz=s.z;s.paso(dt,ox,oz,co,-99);tela.paso(dt,c);o.manoDt=dt;o.viste(c,tela);so.position.set(s.x,alt(s.x,s.z)+.012,s.z)},
  cabeza(){return cab.set(c.x+c.X[J.head*3],c.ys+c.X[J.head*3+1]+.2,c.z+c.X[J.head*3+2])},ver(v){o.o.visible=so.visible=v}};
 for(let i=0;i<8;i++)P.paso(1/60);if(!conCapa)for(const k of o.o.children)if(k.material?.customProgramCacheKey?.()==='capa')k.visible=false;return P}
export {ang};
