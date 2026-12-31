// Quien anda por la sala: tú y los tres agentes. El cuerpo, el andar y la ropa son los del soldado de Nosala, sin armas ni armadura.
import * as T from 'three';import {armario} from '../../nosala/ropa.js';import {capa} from '../../nosala/capa.js';import {J} from '../../nosala/cuerpo.js';import {une,banco} from '../../nosala/mov.js';import {caminante} from '../../nosala/andar.js';import * as BIB from './sala.js';import {alcanza,qmul} from '../../nosala/cuerpo.js';
const js=b=>JSON.parse(new TextDecoder().decode(b)),GES=['coge','tira','cae','levanta','sienta','alza'],ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
/** Un solo banco de movimientos para todos */
export async function pasos(M,lee){const[a,b,c,d,e,f]=await Promise.all(['mov.json','mov.bin','mov2.json','mov2.bin','ges.json','ges.bin'].map(lee));return banco(...une([[js(a),b],[js(c),d,t=>t==='s'||t==='k'?t:null],[js(e),f,(t,n)=>GES.includes(n)?'G':null]]),M.D.ind.huesos)}
const NADA={pinta(){},paso(){},olvida(){}};
/** tinte: el color de la túnica · conCapa: solo la llevas tú */
export async function persona(M,B,lee,{x=0,z=0,g=0,tinte=null,pelo='#fff',conCapa=false,lugar=BIB,silla=0}={}){const{LIBRE,camino,alt}=lugar;
 const o=M.soldado();o.desarma();(await armario(M,lee)).viste(o,{casco:false,coraza:false,grebas:false,capa:true});
 if(tinte){const m=o.ropa.material,f=m.onBeforeCompile,c={value:new T.Color(tinte)},pe={value:new T.Color(pelo)};m.onBeforeCompile=s=>{f(s);s.uniforms.tinte=c;s.uniforms.pelo=pe;s.fragmentShader=s.fragmentShader.replace('uniform float moj;','uniform float moj;uniform vec3 tinte,pelo;').replace('if(vTi<.62)diffuseColor.rgb*=mix','if(vTi<.12)diffuseColor.rgb=tinte*(.62+.30*r3+.12*r2);else if(vTi<.38)diffuseColor.rgb*=pelo;if(vTi<.62)diffuseColor.rgb*=mix')};m.customProgramCacheKey=()=>'ropa-tinte'}
 const s=caminante(B,LIBRE,{x,z,g,armado:false,tela:false}),c=s.c;s.fuelle=1e9;c.vie=[.15,.1];const tela=conCapa?capa(c.E.C,alt):NADA,so=M.sombra(),cab=new T.Vector3();let R=[],fin=null,hacia=null,rapido=false,atasco=0,ux=x,uz=z,tS=Math.random()*9,cY=0,cP=.3;
 /* sentado a la mesa: el tronco y la cabeza son los del actor parado; piernas y brazos se colocan. silla = alto del asiento */
 const EX=(a)=>[Math.sin(a/2),0,0,Math.cos(a/2)],sienta=dt=>{tS+=dt;const L=c.L,C=c.E.C,k=P.ocupado?1:0,p=(q,j)=>{for(let i=0;i<4;i++)L[j*4+i]=q[i]};p([0,Math.sin(s.g/2),0,Math.cos(s.g/2)],0);const in_=.10+.02*Math.sin(tS*.9);p(EX(in_),J.spine05);p([0,0,0,1],J.spine03);p(EX(.05),J.spine02);{const f=1-Math.exp(-dt*4),yo=P.ocupado||s.mira==null?.10*Math.sin(tS*.31):Math.max(-1.1,Math.min(1.1,ang(s.mira-s.g)));cY+=(yo-cY)*f;cP+=((P.ocupado?.30+.05*Math.sin(tS*.4):-.14)-cP)*f;const g=k=>{const a=[0,Math.sin(cY*k/2),0,Math.cos(cY*k/2)],b=EX(cP*k),o=[0,0,0,1];qmul(o,0,a,0,b,0);return o};p(g(.25),J.neck01);p(g(.25),J.neck03);p(g(.5),J.head)}for(const l of['L','R']){p(EX(-1.50),J['upperleg01.'+l]);p(EX(1.44),J['lowerleg01.'+l]);p(EX(.06),J['foot.'+l])}
  const y=C[1]+.30-(silla+.09-.53),e=k*(.5+.5*Math.sin(tS*.45)),m=[.13+.035*Math.sin(tS*1.7)*k,y+.012*Math.abs(Math.sin(tS*5.3))*k,.40+.02*Math.sin(tS*4.1)*k];for(const[l,q]of[['R',m],['L',[.22,y,.37]]])alcanza(C,L,l,{m:q,codo:[.8,-.5,-.35],fd:[-.45,-.12,.88],pal:[-.1,-1,-.1]}).forEach((g,i)=>p(g,J[['upperarm01.','lowerarm01.','wrist.'][i]+l]));c.E.fk(L,0,silla+.09,0,c.G,c.X)};
 const P={o,s,c,get x(){return s.x},get z(){return s.z},get g(){return s.g},get anda(){return R.length>0},get resta(){let d=0,a=[s.x,s.z];for(const p of R){d+=Math.hypot(p[0]-a[0],p[1]-a[1]);a=p}return d},
  /** va hasta ahí rodeando lo que haya. al: hacia dónde mira al llegar */
  ve(x,z,{al=null,llega=null,corre=false}={}){R=camino(s.x,s.z,x,z);hacia=al;fin=llega;rapido=corre;atasco=0;if(!R.length){fin=null;s.encara=al??undefined;llega?.()}else s.encara=undefined;return R.length},
  para(){R=[];fin=null},salta(x,z,g){R=[];fin=null;s.pon(x,z,g);s.encara=g;tela.olvida()},manda:null,
  mira(p){s.mira=p?Math.atan2(p.x-s.x,p.z-s.z):null},
  paso(dt){let ox=0,oz=0,co=0;const m=P.manda;if(m){R=[];s.encara=undefined;[ox,oz,co]=m}
   else if(R.length){let[a,b]=R[0],d=Math.hypot(a-s.x,b-s.z);while(R.length>1&&d<.35){R.shift();[a,b]=R[0];d=Math.hypot(a-s.x,b-s.z)}const l=P.resta;if(l<(lugar.frena??.16)||atasco>1.6){R=[];s.encara=hacia??undefined;const f=fin;fin=null;f?.()}else{ox=(a-s.x)/d;oz=(b-s.z)/d;co=rapido&&l>2.2?1:0;/* sin moverse un rato, se da por llegado */const v=Math.hypot(s.x-ux,s.z-uz)/Math.max(dt,1e-3);atasco=v<.12?atasco+dt:0}}
   ux=s.x;uz=s.z;s.paso(dt,ox,oz,co,-99);if(silla){c.x=s.x=x;c.z=s.z=z;sienta(dt)}tela.paso(dt,c);o.manoDt=dt;o.viste(c,tela);so.position.set(s.x,alt(s.x,s.z)+.012,s.z)},
  cabeza(){return cab.set(c.x+c.X[J.head*3],c.ys+c.X[J.head*3+1]+.2,c.z+c.X[J.head*3+2])},ver(v){o.o.visible=so.visible=v}};
 for(let i=0;i<8;i++)P.paso(1/60);if(!conCapa)for(const k of o.o.children)if(k.material?.customProgramCacheKey?.()==='capa')k.visible=false;return P}
export {ang};
