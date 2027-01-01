// Quien anda por la sala: tú y los tres agentes. El cuerpo, el andar y la ropa son los del soldado de Nosala, sin armas ni armadura.
import * as T from 'three';import {armario} from '../../nosala/ropa.js';import {capa} from '../../nosala/capa.js';import {J} from '../../nosala/cuerpo.js';import {une,banco} from '../../nosala/mov.js';import {caminante} from '../../nosala/andar.js';import * as BIB from './sala.js';import {alcanza,qmul} from '../../nosala/cuerpo.js';
const js=b=>JSON.parse(new TextDecoder().decode(b)),GES=['coge','tira','cae','levanta','sienta','alza'],ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
/** Un solo banco de movimientos para todos */
export async function pasos(M,lee){const[a,b,c,d,e,f]=await Promise.all(['mov.json','mov.bin','mov2.json','mov2.bin','ges.json','ges.bin'].map(lee));return banco(...une([[js(a),b],[js(c),d,t=>t==='s'||t==='k'?t:null],[js(e),f,(t,n)=>GES.includes(n)?'G':null]]),M.D.ind.huesos)}
const NADA={pinta(){},paso(){},olvida(){}};
/** tinte: el color de la túnica · conCapa: solo la llevas tú */
export async function persona(M,B,lee,{x=0,z=0,g=0,tinte=null,pelo='#fff',conCapa=false,lugar=BIB,silla=0,perfil=null}={}){const{LIBRE,camino,alt}=lugar;
 const o=M.soldado();o.desarma();(await armario(M,lee)).viste(o,{casco:false,coraza:false,grebas:false,capa:true});
 if(tinte){const m=o.ropa.material,f=m.onBeforeCompile,c={value:new T.Color(tinte)},pe={value:Array.isArray(pelo)?new T.Color().setRGB(...pelo):new T.Color(pelo)};m.onBeforeCompile=s=>{f(s);s.uniforms.tinte=c;s.uniforms.pelo=pe;s.fragmentShader=s.fragmentShader.replace('uniform float moj;','uniform float moj;uniform vec3 tinte,pelo;').replace('if(vTi<.62)diffuseColor.rgb*=mix','if(vTi<.12)diffuseColor.rgb=tinte*(.62+.30*r3+.12*r2);else if(vTi<.38)diffuseColor.rgb*=pelo;if(vTi<.62)diffuseColor.rgb*=mix')};m.customProgramCacheKey=()=>'ropa-tinte'}
 const s=caminante(B,LIBRE,{x,z,g,armado:false,tela:false}),c=s.c;s.fuelle=1e9;c.vie=[.15,.1];const tela=conCapa?capa(c.E.C,alt):NADA,so=M.sombra(),cab=new T.Vector3();let R=[],fin=null,hacia=null,rapido=false,atasco=0,ux=x,uz=z,tS=Math.random()*9,cY=0,cP=.3;
 /* sentado o de pie junto a la mesa: respira, mira a quien se acerca y, sin tarea, no finge trabajar */
 const EX=(a)=>[Math.sin(a/2),0,0,Math.cos(a/2)],sienta=dt=>{tS+=dt;const L=c.L,C=c.E.C,k=P.ocupado?1:0,p=(q,j)=>{for(let i=0;i<4;i++)L[j*4+i]=q[i]},res=Math.sin(tS*(perfil?.pulso||1)*1.6);
  const libre=!!perfil&&!k,dePie=libre&&perfil.postura==='pie',gBase=libre?s.g+(perfil.giroReposo||0):s.g;
  if(dePie&&perfil.desplaza){const[du,dd]=perfil.desplaza;c.x=s.x=x-Math.cos(g)*du-Math.sin(g)*dd;c.z=s.z=z+Math.sin(g)*du-Math.cos(g)*dd}else{c.x=s.x=x;c.z=s.z=z}
  p([0,Math.sin(gBase/2),0,Math.cos(gBase/2)],0);
  if(dePie){p(EX(.02+.026*res),J.spine05);p([0,0,0,1],J.spine03);p(EX(.015+.024*res),J.spine02)}
  else if(libre){p(EX(.03+.025*res),J.spine05);p([0,0,0,1],J.spine03);p(EX(.02+.022*res),J.spine02)}
  else{p(EX(.10+.024*res),J.spine05);p([0,0,0,1],J.spine03);p(EX(.05+.016*res),J.spine02)}
  {const f=1-Math.exp(-dt*4),yo=P.ocupado||s.mira==null?.12*Math.sin(tS*.31):Math.max(-1.15,Math.min(1.15,ang(s.mira-gBase)));cY+=(yo-cY)*f;cP+=((P.ocupado?.30+.05*Math.sin(tS*.4):dePie?-.02:libre?-.04:-.14)-cP)*f;const g_=k_=>{const a=[0,Math.sin(cY*k_/2),0,Math.cos(cY*k_/2)],b=EX(cP*k_),o_=[0,0,0,1];qmul(o_,0,a,0,b,0);return o_};p(g_(.25),J.neck01);p(g_(.25),J.neck03);p(g_(.5),J.head)}
  if(dePie){p(EX(-.14),J['upperleg01.L']);p(EX(.20),J['lowerleg01.L']);p(EX(-.06),J['foot.L']);p(EX(-.04),J['upperleg01.R']);p(EX(.06),J['lowerleg01.R']);p(EX(-.02),J['foot.R']);
   alcanza(C,L,'L',{m:[.21,.99+.008*res,.05],codo:[1,-.1,-.45],fd:[-.6,-.4,.6],pal:[-.9,-.3,.1]}).forEach((g_,i)=>p(g_,J[['upperarm01.','lowerarm01.','wrist.'][i]+'L']));
   alcanza(C,L,'R',{m:[.23,.72+.010*res,.07],codo:[.6,-.35,-.8],fd:[-.15,-.92,.32],pal:[-.95,-.1,.2]}).forEach((g_,i)=>p(g_,J[['upperarm01.','lowerarm01.','wrist.'][i]+'R']));
   c.E.fk(L,0,.94,0,c.G,c.X)}
  else{for(const l of['L','R']){p(EX(-1.50),J['upperleg01.'+l]);p(EX(1.44),J['lowerleg01.'+l]);p(EX(.06),J['foot.'+l])}
   const sy=perfil?.escala?.[1]||1,hipY=(silla+.09)/sy;
   if(libre){
    alcanza(C,L,'R',{m:[.16,1.06+.008*res,.30],codo:[.85,-.55,-.3],fd:[-.3,-.35,.85],pal:[-.2,-.95,-.1]}).forEach((g_,i)=>p(g_,J[['upperarm01.','lowerarm01.','wrist.'][i]+'R']));
    alcanza(C,L,'L',{m:[.20,1.06+.008*res,.24],codo:[.9,-.45,-.4],fd:[-.4,-.25,.85],pal:[-.2,-.95,-.1]}).forEach((g_,i)=>p(g_,J[['upperarm01.','lowerarm01.','wrist.'][i]+'L']));
   }else{
    const y=C[1]+.30-(silla+.09-.53),m=[.13+.035*Math.sin(tS*1.7)*k,y+.012*Math.abs(Math.sin(tS*5.3))*k,.40+.02*Math.sin(tS*4.1)*k];
    for(const[l,q]of[['R',m],['L',[.22,y,.37]]])alcanza(C,L,l,{m:q,codo:[.8,-.5,-.35],fd:[-.45,-.12,.88],pal:[-.1,-1,-.1]}).forEach((g_,i)=>p(g_,J[['upperarm01.','lowerarm01.','wrist.'][i]+l]));
   }
   c.E.fk(L,0,hipY,0,c.G,c.X)}
  P.anexa?.(c)};
 const P={o,s,c,get x(){return s.x},get z(){return s.z},get g(){return s.g},get anda(){return R.length>0},get resta(){let d=0,a=[s.x,s.z];for(const p of R){d+=Math.hypot(p[0]-a[0],p[1]-a[1]);a=p}return d},
  /** va hasta ahí rodeando lo que haya. al: hacia dónde mira al llegar */
  ve(x,z,{al=null,llega=null,corre=false}={}){R=camino(s.x,s.z,x,z);hacia=al;fin=llega;rapido=corre;atasco=0;if(!R.length){fin=null;s.encara=al??undefined;llega?.()}else s.encara=undefined;return R.length},
  para(){R=[];fin=null},salta(x,z,g){R=[];fin=null;s.pon(x,z,g);s.encara=g;tela.olvida()},manda:null,
  mira(p){s.mira=p?Math.atan2(p.x-s.x,p.z-s.z):null},
  paso(dt){let ox=0,oz=0,co=0;const m=P.manda;if(m){R=[];s.encara=undefined;[ox,oz,co]=m}
   else if(R.length){let[a,b]=R[0],d=Math.hypot(a-s.x,b-s.z);while(R.length>1&&d<.35){R.shift();[a,b]=R[0];d=Math.hypot(a-s.x,b-s.z)}const l=P.resta;if(l<(lugar.frena??.16)||atasco>1.6){R=[];s.encara=hacia??undefined;const f=fin;fin=null;f?.()}else{ox=(a-s.x)/d;oz=(b-s.z)/d;co=rapido&&l>2.2?1:0;/* sin moverse un rato, se da por llegado */const v=Math.hypot(s.x-ux,s.z-uz)/Math.max(dt,1e-3);atasco=v<.12?atasco+dt:0}}
   ux=s.x;uz=s.z;s.paso(dt,ox,oz,co,-99);if(silla)sienta(dt);else P.anexa?.(c);tela.paso(dt,c);o.manoDt=dt;o.viste(c,tela);so.position.set(s.x,alt(s.x,s.z)+.012,s.z)},
  cabeza(){return cab.set(c.x+c.X[J.head*3],c.ys+c.X[J.head*3+1]+.2,c.z+c.X[J.head*3+2])},ver(v){o.o.visible=so.visible=v}};
 for(let i=0;i<8;i++)P.paso(1/60);if(!conCapa)for(const k of o.o.children)if(k.material?.customProgramCacheKey?.()==='capa')k.visible=false;return P}
export {ang};
