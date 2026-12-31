// LA CÁMARA DE FUERA de una pelea con la lid: el soldado visto por detrás. Anda, coge sus armas del suelo y se acerca; cuando le ven, la cámara se le mete en los ojos, y al acabar sale otra vez.
//   ctx.fuera=await fuera({M,lee,so})  ·  el contrato, en la cabecera de cap-guardia.js. El cuerpo y la cámara son los del resto del juego (andar.js); la espada y el escudo, los mismos que luego ves en tus manos (lid-hierro.js)
//   Además: cam (yaw, para que el pulgar mande según lo que se ve) · s (quien anda: pulgar, aliento) · gira · rueda · agacha · toque · mesa({suena,P,O}) · tras(k,dentro): va detrás de la cámara ya colocada; k, por dónde va el camino a los ojos (o de vuelta), de 0 a 1
import * as T from 'three';import {alt,cl,ss,lp} from './terreno.js';import {caminante,camara,VISTA,MARCHA} from './andar.js';import {bancoDe} from './mov.js';import {J as H,qmul} from './cuerpo.js';import {toma,pegada} from './coger.js';import {armario,LLEVA} from './ropa.js';import {brillo} from './pasea.js';
const {sin,cos,PI,hypot,max,min,exp,atan2,abs}=Math,V3=T.Vector3;
/** desde dónde empiezas a andar (m por detrás de donde están las armas) · a qué distancia las coge solo, y a cuál si tocas · lo que tarda en cambiar de mano el escudo */
const HO=.34;
export const LLEGA={desde:4.3,solo:.95,toca:2.3,pasa:.42};
/** el sitio de la mano izquierda en el escudo (asa) y cómo cae la hoja respecto al puño */
const ASA=new V3(-.304,0,-.061);
export async function fuera({M,lee,so=null}={}){
 const B=await bancoDe(lee,M.D.ind.huesos,['coge','cogealto']),o=M.soldado();o.desarma();(await armario(M,lee)).viste(o,LLEVA.isla);
 // para apagarlo y encenderlo sin que salte: se deshace a puntos. Se prepara desde el principio, que cambiarlo luego obliga a compilar
 // Y su luz: la luna está enfrente y a él se le ve la espalda. Un filo de luna en los bordes y un poco de azul en lo oscuro, solo a él: subir la luz de todos quitaba la noche
 const MA=[],LZ={value:new T.Vector4(.30,.40,.62,0)},RE={value:new V3(.18,.225,.32)};LZ.value.w=2.6;
 const alumbra=m=>{const f=m.onBeforeCompile,k=m.customProgramCacheKey?.bind(m);m.alphaHash=true;m.onBeforeCompile=function(s,x){f?.call(this,s,x);s.uniforms.luF=LZ;s.uniforms.reF=RE;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 luF;uniform vec3 reF;').replace('#include <opaque_fragment>',`{vec3 vF=normalize(vViewPosition),lF=vec3(0.);
#if NUM_DIR_LIGHTS>0
 lF=directionalLights[0].direction;
#endif
 float bF=pow(1.-clamp(abs(dot(normal,vF)),0.,1.),3.);outgoingLight+=luF.rgb*luF.w*bF*smoothstep(-.35,.55,dot(normal,lF)+.35*normal.y)*(.25+diffuseColor.rgb*1.6)+diffuseColor.rgb*reF*(.75+.45*normal.y);}
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>(k?k():'')+'|fuera';m.needsUpdate=true};
 const ene={x:0,z:-99,on:false},ob={ocupa:(x,z,r=0)=>ene.on&&hypot(x-ene.x,z-ene.z)<.62+r,fuera:(x,z)=>hypot(x,z)>12.4},NADA=[];let me={suena(){},P:null,O:null};
 const v=new V3(),w=new V3(),a=new V3(),b=new V3(),c_=new V3(),q1=new T.Quaternion(),m4=new T.Matrix4();
 const s=caminante(B,ob,{armado:false,huella:(x,z,r,izq)=>{const h=(M.hondo?.(x,z)??-1)>.01,f=cl((s.v-.6)/3.4),y=alt(x,z);a.set(x,y,z);me.suena(h?'charco':'barro',(s.agach?.13:.24)+.34*f,a);b.set(0,1,0);h?me.P?.agua(a,.4+.3*f):me.P?.barro(a,b,.12+.3*f);M.pisa?.(x,z,1,s.g)}}),cam=camara(M.cam);
 cam.cir=()=>NADA;cam.peso=1;cam.hom=.50;s.armado=0;
 /* de qué lado del puño queda el pulgar */const SG=Object.fromEntries(['L','R'].map(l=>{const m=M.vestuario.piel.manos[l],p=m.agarre,j=m.j;return[l,(p[3]*(j[3][0]-j[12][0])+p[4]*(j[3][1]-j[12][1])+p[5]*(j[3][2]-j[12][2]))<0?-1:1]}));
 const br=brillo(M),puño=(l,p,d)=>o.puño(l,p,d);let fase='',A=null,xs=null,as=null,al=VISTA.alto,fb=null,vi=.3,t=0,op=1,tengo=false,kE=0,kX=0,pE=null,pX=null,pide=false,cog=null,g0=0,gira=0;const LUNA=atan2(M.SOL?.x??.23,M.SOL?.z??-1),ang=q=>atan2(sin(q),cos(q));
 const haciaMano=(l,o_)=>{const g=s.c.G,j=H['wrist.'+l],e=H['lowerarm01.'+l],C=B.E.C,d=[C[j*3]-C[e*3],C[j*3+1]-C[e*3+1],C[j*3+2]-C[e*3+2]];return o_.set(...d).normalize().applyQuaternion(q1.set(g[j*4],g[j*4+1],g[j*4+2],g[j*4+3]).normalize())};
 /** el escudo, en el brazo: el codo en el centro, la mano en el canto y la cara hacia fuera */
 const enBrazo=(p,q)=>{const X=s.c.X,j=H['wrist.L']*3,e=H['lowerarm01.L']*3;v.set(X[e]-X[j],X[e+1]-X[j+1],X[e+2]-X[j+2]).normalize();puño('L',a,w);w.multiplyScalar(SG.L);w.addScaledVector(v,-w.dot(v)).normalize();q.setFromRotationMatrix(m4.makeBasis(v,w,c_.crossVectors(v,w)));p.copy(ASA).applyQuaternion(q).negate().add(a)};
 /** la espada, en el puño: la hoja sale por el lado del pulgar y los filos van con los nudillos */
 const enPuño=(p,q)=>{puño('R',p,v);v.multiplyScalar(SG.R);haciaMano('R',w);w.addScaledVector(v,-w.dot(v)).normalize();q.setFromRotationMatrix(m4.makeBasis(v,w,c_.crossVectors(v,w)))};
 const pE_=new V3(),qE=new T.Quaternion(),pX_=new V3(),qX=new T.Quaternion();
 /* con el brazo caído la hoja le cruzaba por delante de las piernas: la mano gira un poco y apunta hacia delante y hacia fuera */const qM=[0,0,0,1],muñeca=()=>{const w=s.c.ges?0:s.armado>.9?1:0;gM+=(w-gM)*.12;if(gM<.01)return;const G=s.c.G,j=H['wrist.R']*4,e=H['lowerarm01.R']*4;haciaMano('R',w_);const a=.35*gM;for(const[k,f]of[[e,.4],[j,1]]){const s_=sin(a*f/2);qmul(qM,0,[w_.x*s_,w_.y*s_,w_.z*s_,cos(a*f/2)],0,G,k);for(let c=0;c<4;c++)G[k+c]=qM[c]}};let gM=0;const w_=new V3();
 const lleva=dt=>{if(!xs)return;
  if(pE){pE(dt);if(kE>0||cog&&cog.a.ya>.42)kE=min(1,kE+dt/LLEGA.pasa);if(kE>0){enBrazo(pE_,qE);const k=ss(0,1,kE);as.o.position.lerp(pE_,k);as.o.quaternion.slerp(qE,k)}if(kE>=1)pE=null}else if(kE>=1)enBrazo(as.o.position,as.o.quaternion);
  if(pX){pX(dt);kX=min(1,kX+dt/.3);enPuño(pX_,qX);const k=ss(0,1,kX);xs.o.position.lerp(pX_,k);xs.o.quaternion.slerp(qX,k);if(kX>=1)pX=null}else if(kX>=1)enPuño(xs.o.position,xs.o.quaternion);
  {/* la capa, por detrás del escudo: es más ancho que el del barco */const c=s.c;c.sinEscudo=kE<.6;if(!c.sinEscudo){const q=c.escudo||=new Float32Array(8);v.set(0,0,1).applyQuaternion(as.o.quaternion);as.o.position.toArray(q);v.toArray(q,3);q[6]=.43;q[7]=.115}else c.escudo=null}
  s.armado=kE>=1?kX>=1?1:.5:0;o.mano.L.agarra=kE>.3?1:0;o.mano.R.agarra=kX>0||cog?.que==='xs'&&cog.a.ya>=0?1:0;
  xs.o.visible=as.o.visible=op>.5};
 const vePone=()=>{o.o.visible=op>.02;for(const m of MA)m.opacity=op;if(xs&&(tengo||cog))xs.o.visible=as.o.visible=op>.5};
 const pon=(x,z,g)=>{s.pon(x,z,g);s.agach=false;s.c.vie=[.6,1.6];for(let i=0;i<40;i++)s.paso(1/40,0,0,false,-99);cam.li=false;cam.yaw=g;cam.pit=.12;cam.dist=cam.d=3.5;al=VISTA.alto};
 /* vestido una vez ya: la capa nace al vestirlo, y también tiene que saber apagarse */pon(0,4,PI);o.viste(s.c,s.tela);o.o.traverse(q=>{for(const m of[].concat(q.material||[]))if(!MA.includes(m)){MA.push(m);alumbra(m)}});
 /** al acabar, los dos en el cuadro: la cámara se corre de lado hasta tener en medio al que queda en pie y al caído. De pie en el móvil, él solo tapaba al otro o lo dejaba fuera */
 const encuadra=()=>{const c=M.cam,al=c.aspect<1,k=ss(.6,3.8,t);if(k<=0)return;v.set(1,0,0).applyQuaternion(c.quaternion);v.y=0;v.normalize();const m=al?.5:.38,l=(s.x+(ene.x-s.x)*m-c.position.x)*v.x+(s.z+(ene.z-s.z)*m-c.position.z)*v.z;c.position.addScaledVector(v,l*k)};
 const F={s,cam,o,op:()=>op,mesa(x){me=x},
  armas(J,xs_,as_){xs=xs_;as=as_;fase='armas';tengo=false;kE=kX=0;pE=pX=cog=null;pide=false;op=1;o.mano.L.agarra=o.mano.R.agarra=0;s.armado=0;const x=xs.o.position.x*.5+as.o.position.x*.5,z=xs.o.position.z*.5+as.o.position.z*.5;pon(x-sin(J.g)*LLEGA.desde,z-cos(J.g)*LLEGA.desde,J.g);J.x=s.x;J.z=s.z},
  coge:()=>tengo,toque(){if(fase==='armas')pide=true},
  entra(J){fase='anda';op=1;if(xs&&!tengo||hypot(J.x-s.x,J.z-s.z)>.05){tengo=true;kE=kX=1;pE=pX=cog=null;s.armado=1;pon(J.x,J.z,J.g)}},
  dentro(){fase='dentro'},/* ya ha caído: se sale por detrás y la cámara da media vuelta despacio, hasta tenerlo a contraluz con el otro a los pies */sale(J){fase='sale';op=0;t=0;pon(J.x,J.z,J.g);cam.pit=.17;cam.dist=cam.d=3.0;g0=J.g;gira=ang(LUNA-g0)},acaba:q=>q>5.2,
  /** la cámara ya va a los ojos: el cuerpo acaba el paso que estaba dando */sigue(dt){s.paso(dt,0,0,false,-99);o.manoDt=dt;muñeca();o.viste(s.c,s.tela);lleva(dt)},
  agacha(){if(!s.c.ges)s.agach=!s.agach},arriba(){s.agach=false},gira(dx,dy){gira=0;cam.yaw-=dx;cam.pit=cl(cam.pit+dy,-.35,.9)},rueda(d){cam.dist=cl(cam.dist+d*.003,2.4,6)},
  paso(dt,m,J,E){t+=dt;ene.x=E.x;ene.z=E.z;ene.on=true;const quieto=!!s.c.ges||!!cog||fase==='sale';
   if(fase==='armas'){const L=[[as,'as'],[xs,'xs']];if(!cog&&!tengo){const[q,que]=kE>=1?L[1]:L[0],d=hypot(q.o.position.x-s.x,q.o.position.z-s.z);if(que==='xs'||d<LLEGA.solo||pide&&d<LLEGA.toca){pide=false;s.agach=false;v.copy(q.o.position);cog={que,a:toma(s,{x:v.x,y:v.y+.03,z:v.z},{ob,ritmo:que==='xs'?1.35:1.2})};me.suena('barro',.35,v)}}
    else if(cog){if(cog.a.llega(dt,l=>puño(l,w))){me.suena('coge',.7,w);if(cog.que==='xs'){me.suena('hierro',.2,w);pX=pegada(xs.o,s.c,puño)}else{me.suena('barro',.4,w);pE=pegada(as.o,s.c,puño)}}
     if(cog.a.ya>=0&&(cog.que==='as'?kE>=1:kX>=1)&&!(cog.que==='xs'&&s.c.ges)&&(cog.que==='xs'||cog.a.ya>.85)){if(cog.que==='xs')tengo=true;cog=null}else if(cog.a.ya<0&&!s.c.ges)/* algo le ha cortado el gesto */cog=null}}
   s.mira=cam.yaw;s.alto=cam.pit-.17;if(fase==='sale'){/* mira al que ha caído */s.mira=atan2(E.x-s.x,E.z-s.z);s.alto=.55;const k=ss(.5,4.6,t);if(gira)cam.yaw=g0+gira*.86*k;if(M.cam.aspect<1){cam.dist=3+.9*k;if(gira)cam.pit=.17+.13*k}}const n=max(1,Math.ceil(dt/.034));for(let i=0;i<n;i++)s.paso(dt/n,quieto?0:m?.ox||0,quieto?0:m?.oz||0,!quieto&&!!m?.corre,-99);
   o.manoDt=dt;muñeca();o.viste(s.c,s.tela);lleva(dt);
   {const q=fase==='armas'&&!cog&&!tengo?as.o.position:null;br.material.opacity+=((q?.55*(.8+.2*sin(t*3.2)):0)-br.material.opacity)*.12;if(q){br.position.set(q.x,q.y+.22,q.z)}br.visible=br.material.opacity>.01}
   al+=((s.agach?VISTA.agach:VISTA.alto)-al)*(1-exp(-dt*(s.agach?VISTA.baja:5)));cam.pon(dt,s,-99,al);if(fase==='sale')encuadra();fb??=0;fb+=((M.cam.aspect<1?62:50)-(fb||(M.cam.aspect<1?62:50)))*(1-exp(-dt*5));fb||=M.cam.aspect<1?62:50;lent=fb+cam.ab;
   J.x=s.x;J.z=s.z;J.g=s.g;J.v=s.v;J.agach=s.agach},
  /** la lente: de lo que se abre desde fuera a lo que se abre en los ojos, y el cuerpo, que se deshace antes de que la cámara lo atraviese */
  tras(k,dentro){const c=M.cam,i=c.aspect<1?78:58,f=dentro?lp(lent,i,ss(0,1,k)):lp(i,lent,ss(0,1,k));if(abs(c.fov-f)>1e-3){c.fov=f;c.updateProjectionMatrix()}op=dentro?1-ss(.38,.66,k):ss(.30,.62,k);vePone();/* de lejos todo está casi a foco: él, y el que espera al fondo */const O=me.O;if(O){const h=dentro?ss(0,1,k):1-ss(0,1,k);if(!dentro||k<1){O.hondura=lp(HO,1,h);O.estela=lp(.4,1,h)}if(!dentro){const d=hypot(ene.x-c.position.x,ene.z-c.position.z),y=hypot(s.x-c.position.x,s.z-c.position.z);O.foco=1/lp(1/max(.6,y),1/max(.6,d),.45)}}},
  tira(){o.o.removeFromParent();br.removeFromParent()}};let lent=50;
 o.o.visible=false;return F}
