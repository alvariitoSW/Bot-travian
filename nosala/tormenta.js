// Capítulo 1: la tormenta. En cubierta, alguien te busca a tientas; un rayo, el palo, el agua; y nadar hacia un fuego hasta que el mar te traga. Todo en primera persona. No se puede perder.
//   CAPS.tormenta={nombre:'La tormenta',sitio:c=>barco({calidad:c}),crea:tormenta} · acaba con fin='orilla' y ctx.va(ctx.sigue)
// Las voces son datos/voz-{quien,nadie,agarrate,grita,fondo}.mp3. Si falta alguna, queda su hueco y su subtítulo; si está, la escena dura lo que dure la voz.
import * as T from 'three';import {cl,ss,lp} from './terreno.js';import {armario,LLEVA} from './ropa.js';import {caminante,operador} from './andar.js';import {une,banco,ang} from './mov.js';import {poses} from './pose.js';import {J,qrot} from './cuerpo.js';import {borda,ancho,VIE} from './barco.js';import {mano} from './despierta.js';import {sumaMar,voces} from './ruidos-mar.js';import {pasos} from './pasos.js';
const {hypot,sin,cos,atan2,PI,abs,min,max,exp,random,floor}=Math,js=b=>JSON.parse(new TextDecoder().decode(b)),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),az=(a,b)=>a+(b-a)*random();
export async function tormenta(ctx){const{M,lee,so=null,di=()=>{},voz=()=>{},tel=null}=ctx,C=M.cam,W=M.W;M.usa();
 const[a,b,g1,g2,VO]=await Promise.all([lee('mov.json'),lee('mov.bin'),lee('ges.json'),lee('ges.bin'),voces(ctx)]),B=banco(...une([[js(a),b],[js(g1),g2,(t,n)=>['cae','levanta','coge'].includes(n)?'G':null]]),M.D.ind.huesos),mar=sumaMar(so);
 // ---- Caricles: el soldado de siempre, con capa azul y un fanal en la mano ----
 const AR=await armario(M,lee),cu=M.soldado();cu.desarma();AR.viste(cu,LLEVA.barco);/* calado, y con el asa del fanal en el puño */AR.piel.un.moj.value=1;if(cu.mano)cu.mano.L.agarra=1;M.nave.add(cu.o);const po=poses(B.E),K={tea:1,saca:0},ob2={ocupa:()=>false,fuera:()=>false,alto:()=>0},q=caminante(B,ob2,{x:.1,z:-6.4,g:0,armado:false,retoca:(L,c,dt)=>po.haz(L,c,{tea:K.tea})});q.c.vie=[VIE[0]*6,VIE[1]*6];for(let i=0;i<40;i++)q.paso(1/40,0,0,false,-99);cu.viste(q.c,q.tela);cu.o.children.at(-1).material.color.set('#22343c');cu.o.visible=false;
 // el lino y el bronce, calados: el fanal no los quema
 cu.o.children[0].material.color.set('#8b8781');cu.o.children[0].material.roughness=.7;cu.o.children[1].material.color.multiplyScalar(.7);
 const F2=M.fanales[1],vM=V();
 const manoI=()=>{const c=q.c,j=J['wrist.L'],E=B.E.C,a=J['lowerarm01.L'],r=[0,0,0],d=[E[j*3]-E[a*3],E[j*3+1]-E[a*3+1],E[j*3+2]-E[a*3+2]],l=hypot(...d);qrot(r,0,c.G,j*4,d[0]/l*.07,d[1]/l*.07,d[2]/l*.07);return vM.set(c.x+c.X[j*3]+r[0],c.ys+c.X[j*3+1]+r[1],c.z+c.X[j*3+2]+r[2])};
 const boca=()=>vM.set(q.x,1.6,q.z).applyMatrix4(M.nave.matrixWorld).clone();
 // ---- mis brazos, para nadar ----
 const br=[AR.piel.suelto(),AR.piel.suelto(true)];for(const m of br){M.e.add(m.o);m.o.visible=false;m.dedos([-.16,-.18,-.18,-.14,-.1])}
 // ---- un velo propio: la espuma en los ojos y el negro del fondo ----
 const velo=document.createElement('div');velo.setAttribute('aria-hidden','true');Object.assign(velo.style,{position:'fixed',inset:'0',pointerEvents:'none',zIndex:3,opacity:0,background:'#000'});document.body.append(velo);let vo=-1,vc='';const pinta=(c,o)=>{if(c!==vc){vc=c;velo.style.background=c}if(abs(o-vo)>.008||o===0&&vo){vo=o;velo.style.opacity=o.toFixed(3)}},lz=M.r.domElement;let bo=0;const borra=k=>{k=k<.3?0:k;if(abs(k-bo)>.25||!k&&bo){bo=k;lz.style.filter=k?`blur(${k.toFixed(1)}px)`:''}};
 M.suave=ctx.suave;const pie=pasos(so,M);const cam=operador({yaw:PI+.12,pit:.02,dist:0,d:0,li:true,pon(){}}),s={x:-1.12,y:0,z:9.9,g:PI,v:0};
 let fase='cubre',t=0,tf=0,up=0,vx=0,vz=0,paso=0,ant=0,bal=0,anda=0,tR=2.3,hinc=0,caeA=0,golpe=0,moja=0,cola=[],ev=[],fin=null,ho=0,ySur=null,bz=0,quieto=0,bajo=false,tBajo=0,sF=0,ro=0,emb=0,hint=0,mira=0,baja=0;
 const A0=atan2(M.FU.x,M.FU.z),E3=new T.Euler(),qa=new T.Quaternion(),qb=new T.Quaternion(),p1=V(),p2=V(),e1=V(),yo=V(),mZ=new T.Matrix4(),pw=[0,0],or=[0,0];
 const en=(s_,f)=>cola.push([t+s_,f]),pasa=f=>{fase=f;tf=0;ev.push({t:f})},son=(n,o)=>so?.pon(n,o),dice=(n,txt,d,p)=>{const L=VO[n]||0;if(L)son('voz_'+n,p||{});di('',0);voz(txt,max(1200,(L||d)*1000+500));ev.push({t:'voz',n});return L||d};
 // el trueno llega después que la luz: lejos, varios segundos; la distancia se exagera un poco menos que la de verdad
 const rayo=o=>{tR=max(tR,az(8.5,12));const d=M.rayo(o),dl=W.flD.value;ev.push({t:'rayo'});if(o.en){son('rayo',{});return}const u=cl((d-120)/420);en(.35+d/300,()=>son('trueno',{x:C.position.x+dl.x*60,y:30,z:C.position.z+dl.z*60,vol:lp(1.25,.6,u),tono:lp(1.1,.82,u)}))};
 const amb=(x,s_=.4)=>{if(mar)for(const k in x)mar[k]?.(x[k],s_)};const miraA=(yw,pt=null,top=1.9)=>cam.lleva(yw,pt,DT,{top,ac:4})/* si toca la vista manda él: -1 */;let DT=.016;
 // ---------- la respuesta ----------
 const contesta=()=>{if(fase!=='pregunta')return false;pasa('nadie');di('');const d=dice('nadie','«Nadie.»',.9,{});en(d+.45,()=>{K.rie=1;const D=dice('agarrate','«Pues agárrate, Nadie.»',2.5,boca());en(D+1.1,elRayo)});return true};
 // el palo: el rayo pega arriba, el palo da un bandazo, saltan los cabos y se viene encima en segundo y medio, por encima de Caricles
 const CAE=1.0,DURA=1.5,elRayo=()=>{pasa('rayo');p1.set(0,8.9,-1.5).applyMatrix4(M.nave.matrixWorld);rayo({en:p1.clone(),f:1.35,lejos:26});golpe=1;M.agacha=.75;ctx.vibra?.([60,40,120]);
  en(.25,()=>son('parte',{x:0,y:4,z:-1.5}));en(.8,()=>{M.parte(1);son('restalla',{x:2,y:3,z:0});golpe=max(golpe,.5)});en(1.3,()=>{M.parte(-1);son('restalla',{x:-2,y:3,z:-1})});en(1.55,()=>{dice('grita','«¡Nadie!»',.9,boca());M.parte(0)});
  // la ola que levanta la proa: sale de lejos y llega cuando el palo toca
  const g=W.oG.value;g.set(-66,6.4,12);sF=17};
 // el golpe no se ve: negro. Y lo siguiente es ya la caída: la borda que se aleja, él asomado con el fanal
 const NEG=.17,ZB=5.55,alAgua=()=>{pasa('cae');pinta('#000',1);son('cae_palo',{x:s.x,y:1,z:s.z-1,vol:1.2});en(.05,()=>son('golpemar',{vol:1.2}));en(1.0,()=>son('traga',{vol:.9}));golpe=1;ctx.vibra?.([90,30,200]);M.palo.rotation.set(1.42,.08,.02);q.pon(-ancho(ZB)+.40,ZB-.12,-PI/2);q.agach=false;K.tea=1;s.x=-ancho(ZB)-3;s.z=ZB;
  en(NEG-.03,()=>{rayo({rumbo:PI/2+.55,lejos:240,f:1.25});M.lamina(-1,ZB+2.6,1.1)})};
 // ---------- nadar ----------
 const NADA=()=>ctx.T?ctx.T('Desliza el pulgar izquierdo: nada hacia el fuego.','Nada hacia el fuego: W A S D.'):'Nada hacia el fuego.';
 const alMar=()=>{pasa('nada');voz('',0);pw[0]=VIE[0]*25+3;pw[1]=VIE[1]*25-2;ho=2.6;ySur=null;cam.yaw=A0+.15;cam.pit=-.35;cu.o.visible=false;F2.v=0;F2.f=0;M.fuego=.9;W.oG.value.y=0;sF=0;M.cab=M.esc=0;M.lejos=true;hinc=0;K.fov=0;so?.oyente?.(0,0,0,0);son('burbujas',{vol:1.2});tR=1.1;
  // a los seis segundos el barco se parte: el ruido te vuelve la cabeza, y luego otra vez al fuego
  en(5.9,()=>{K.vo=tf+3.6;di('',0);son('parte',{x:0,y:2,z:0,vol:2.2})});/* cuando ya la está mirando */en(7.4,()=>{M.quiebra();rayo({rumbo:A0+PI-.5,lejos:260,f:1});en(.9,()=>son('cae_palo',{x:0,y:1,z:0,vol:2}))});en(2.7,()=>di(NADA(),3000));
  // lo que el barco soltó pasa a tu lado
  const D=[VIE[0],VIE[1]],pon=(i,a,b,g)=>M.flota(i,pw[0]+D[0]*a-D[1]*b,pw[1]+D[1]*a+D[0]*b,g);en(.1,()=>pon(0,7.5,-1.3,.6));en(9.6,()=>pon(1,8.5,1.5,1));en(14.5,()=>pon(2,9,-1.2,2))};
 const alFondo=()=>{pasa('fondo');di('',0);W.tur.value=.075;borra(0);for(const f of M.flotan)f.o.visible=false;
  // medio barco baja contigo, a contraluz
  {const a=cam.yaw+.80;M.hunde={p:V(C.position.x+sin(a)*9.5,C.position.y+4.2,C.position.z+cos(a)*9.5),px:-.38,g:a+1.75,v:.8}}
  son('traga',{vol:1.3});golpe=.8;amb({temporal:0,lluvia:0,jarcia:0,cuaderna:0,sordo:.9},.5);ctx.vibra?.([40,60,160]);en(2.9,()=>rayo({rumbo:cam.yaw,lejos:150,f:.9}));en(1.1,()=>son('burbujas',{vol:.8,tono:.7}));en(3.0,()=>son('burbujas',{vol:.4,tono:.55}));
  en(4.6,()=>{amb({sordo:.35},1.5);const d=dice('fondo','Lo que lo salvó una vez lo matará.',4.2,{}),n=min(2.9,d+.7);
   // a los 2,9 s ya está todo negro: se cambia de sitio debajo de la voz, que acaba tranquila
   en(n,()=>{tel?.(true,.15);fin='orilla';pasa('fin');amb({sordo:0},max(.6,d+.7-n));ctx.va?.(ctx.sigue,{voz:(d+.7-n)*1000})})})};
 // ---------- un cuadro ----------
 const cubierta=(dt,m)=>{if(K.lleva&&hypot(m.ox||0,m.oz||0)<.05&&s.z>5)m={ox:cl(-s.x*.7,-.5,.5),oz:-.88};const mu=hypot(m.ox||0,m.oz||0)>.05&&fase!=='nadie'&&fase!=='rayo'||false,F=M.F;
  if(mu)anda+=dt;if(t>1.6&&(anda>.1||t>4.2)){baja=max(0,baja-dt);up=baja>0?max(.22,up-dt*2.2):min(1,up+dt/1.15)}
  // anda agarrándose; el suelo lo lleva hacia donde se inclina
  const ve=.98*ss(.3,1,up),tx=mu?m.ox*ve:0,tz=mu?m.oz*ve:0,k=1-exp(-dt*(mu?4.5:7));vx+=(tx-vx)*k;vz+=(tz-vz)*k;if(fase!=='cubre'&&s.z>5.5)vz-=dt*3.2*min(1.6,s.z-5.4);const ag=mu?1:.22;vx-=9.8*sin(F.rz)*.34*dt*ag;vz+=9.8*sin(F.px)*.26*dt*ag;
  const no=(x,z)=>z>10.6||z<3.9||M.ob.ocupa(x,z)||hypot(x-q.x,z-q.z)<.95&&cu.o.visible;let nx=s.x+vx*dt,nz=s.z+vz*dt;if(!no(nx,nz)||no(s.x,s.z)&&nz<10.6){s.x=nx;s.z=nz}else if(!no(nx,s.z)){s.x=nx;vz*=.6}else if(!no(s.x,nz)){s.z=nz;vx*=.6}else vx=vz=0;{const l=lp(.52,ancho(s.z)-.80,ss(4.7,6.9,s.z));if(abs(s.x)>l)s.x+=(Math.sign(s.x)*l-s.x)*(1-exp(-dt*9))}
  const v=s.v=hypot(vx,vz);paso+=v*dt;if(floor(paso/.62)!==ant){ant=floor(paso/.62);if(v>.2){pie(s.x,s.z,{v,izq:!!(ant&1),suelo:'madera'});son('mojado',{vol:.30});if(random()<.3)son('cruje',{x:s.x+az(-1,1),y:0,z:s.z+az(-1,1),vol:.6})}}bal+=(cl(v/1.1)-bal)*(1-exp(-dt*6));
  // ojos: balanceo del paso, y el cuerpo que se echa contra la cuesta
  const be=.026*bal*abs(sin(paso/.62*PI)),la=.018*bal*sin(paso/.62*PI),agz=.055*sin(t*.9)*.3,y=lp(.90,1.62,ss(0,1,up))-be+.012*sin(t*1.7);p1.set(s.x+la*cos(cam.yaw)+sin(F.rz)*.22,y,s.z).applyMatrix4(M.nave.matrixWorld);const g=golpe*golpe*.045;p1.x+=g*sin(t*41);p1.y+=g*sin(t*53+1);C.position.copy(p1);
  E3.set(-cam.pit+agz+g*.6*sin(t*37),cam.yaw+PI,-la*.5+F.rz*.10+g*.8*sin(t*29+2)+lp(.10,0,up),'YXZ');qa.setFromEuler(E3);qb.identity().slerp(M.nave.quaternion,.60);C.quaternion.copy(qb.multiply(qa))};
 const caricles=dt=>{if(!cu.o.visible)return;const z1=min(max(s.z-2.15,1.0),4.4),PA=[[.12,-4.6],[.64,-2.7],[.64,-.5],[.22,.55],[s.x*.35+.05,z1]];K.i??=0;let ox=0,oz=0;if(fase==='busca'||fase==='pregunta'){const p=PA[K.i],d=hypot(p[0]-q.x,p[1]-q.z);if(d<.22&&K.i<PA.length-1)K.i++;if(d>.2){ox=(p[0]-q.x)/d;oz=(p[1]-q.z)/d}else if(K.i===PA.length-1)K.ya=1}
  const pr=q.z<.4?.95:.62;q.encara=K.ya||fase==='nadie'||fase==='rayo'||fase==='cae'?atan2(s.x-q.x,s.z-q.z):null;q.mira=q.encara;q.alto=fase==='rayo'?-.85*ss(.3,.8,tf):0;q.agach=fase==='rayo'&&caeA>.75;for(let i=0;i<2;i++)q.paso(dt/2*pr,ox*1.0,oz*1.0,false,-99);
  // se inclina con el barco y se agarra: el cuerpo no va clavado a la cubierta
  cu.viste(q.c,q.tela);cu.o.rotation.set(-M.F.px*.55,0,-M.F.rz*.55);cu.o.updateMatrix();
  p2.copy(manoI());p2.sub(cu.o.position).applyEuler(cu.o.rotation).add(cu.o.position);const a=sin(t*2.6)*.22,c=sin(t*2.1+1)*.18;p2.applyMatrix4(M.nave.matrixWorld);F2.g.position.set(p2.x+sin(a)*.24,p2.y-.24,p2.z+sin(c)*.24);F2.g.rotation.set(-c,t*.3,a)};
 const COR=1.25,agua=(dt,m)=>{const mu=hypot(m.ox||0,m.oz||0)>.05&&fase==='nada',yS=M.marEn(pw[0],pw[1],or);ySur=ySur===null?yS:ySur+(yS-ySur)*(1-exp(-dt*(fase==='fondo'?.5:K.ult?6:5.5)));
  if(fase==='nada'){quieto=mu?0:quieto+dt;bz+=dt*(mu?.62:.12);const im=mu?(.75+.5*max(0,sin(bz*2*PI*2))):0,v=1.45*im*(ho>.6?.6:1);pw[0]+=((mu?m.ox*v:0)+or[0]*.16+VIE[0]*COR)*dt;pw[1]+=((mu?m.oz*v:0)+or[1]*.16+VIE[1]*COR)*dt;
   // si para, se hunde; si nada, sale
   const cic=(quieto-1.6)%8.6,baja_=!mu&&tf>2.4&&quieto>1.6&&cic<4;ho+=mu||tf<2.4?-dt*(ho>.5?1.55:.9):baja_?dt*.62*ss(0,.9,cic):-dt*.95;ho=cl(ho,0,max(1.35,tf<2.4?3:ho-dt*1.5));if(quieto>4.2&&tf>(K.avi||0)&&!K.ult){K.avi=tf+8;di(NADA(),3600)}if(mu&&floor(bz*2)!==K.bz){K.bz=floor(bz*2);if(ho<.5){son('brazada',{});if(random()<.33)en(.25,()=>son('boquea',{vol:.5}))}}}
  const xo=pw[0],zo=pw[1],y=ySur+.27+.05*sin(bz*4*PI)*(mu?1:.4)-ho,e_=y-yS;
  // la raya del agua se cruza de golpe: nunca se queda el ojo a medias, ni dentro ni fuera
  K.la=fase==='fondo'?-1:(K.la||(e_<0?-1:1))>0?(e_<-.10?-1:1):(e_>.05?1:-1);/* al hundirse ya no se vuelve a salir, venga la ola que venga */const eb=fase==='fondo'?min(e_,-.6):K.la>0?max(e_,.18):min(e_,-.18);K.eb=K.eb===undefined?eb:K.eb+(eb-K.eb)*(1-exp(-dt*22));const yb=yS+K.eb;C.position.set(xo,yb,zo);const rl=.075*sin(bz*2*PI)*(mu?1:.3)+.05*sin(t*.8),dx=M.marEn(xo+1.2,zo)-M.marEn(xo-1.2,zo),dz=M.marEn(xo,zo+1.2)-M.marEn(xo,zo-1.2),pe=(sin(cam.yaw)*dx+cos(cam.yaw)*dz)/2.4;emb+=(cl(pe,-.5,.5)*.42-emb)*(1-exp(-dt*3));ro+=(rl-ro)*(1-exp(-dt*5));const g=golpe*golpe*.05;
  E3.set(-cam.pit+emb+g*sin(t*31),cam.yaw+PI,ro+hinc+g*sin(t*27),'YXZ');C.quaternion.setFromEuler(E3);s.x=xo;s.z=zo;s.y=y;s.v=mu?1.2:.3;
  // brazadas: un brazo sale, va por encima y entra delante; el otro, medio ciclo después
  C.updateMatrixWorld();br.forEach((h,i)=>{const u=((bz+i*.5)%1+1)%1,L=i?-1:1,ve=mu&&ho<.9;K.b=(K.b||0)+((ve?1:0)-(K.b||0))*(1-exp(-dt*3));h.o.visible=K.b>.05&&u<.74;if(!h.o.visible)return;const f=u/.74,Q=[[0,.36,-.40,.16,.44,-.62,-.12],[.30,.27,-.045,.36,.40,-.20,.02],[.55,.105,-.13,.58,.25,-.29,.25],[1,.15,-.62,.44,.30,-.78,.10]],k=f<.30?0:f<.55?1:2,w=ss(Q[k][0],Q[k+1][0],f),z=Q[k].map((a,n)=>lp(a,Q[k+1][n],w)),bj=(1-K.b)*.35;
   // la mano va del codo a su sitio, con la palma hacia abajo
   e1.set(L*(z[1]-z[4]),z[2]-z[5],-(z[3]-z[6])).normalize();p2.set(0,1,0).addScaledVector(e1,-e1.y);p2.x+=L*.25;p2.addScaledVector(e1,-p2.dot(e1)).normalize();yo.crossVectors(p2,e1);h.o.position.set(L*z[1],z[2]-bj,-z[3]).applyMatrix4(C.matrixWorld);h.o.quaternion.copy(C.quaternion).multiply(qa.setFromRotationMatrix(mZ.makeBasis(yo,p2,e1)))})};
 const R={get t(){return t},get fase(){return fase},get fin(){return fin},cam,s,M,foco:()=>s,mide(){K.fov=0},estado:()=>({fase,t:+t.toFixed(1),x:+s.x.toFixed(1),z:+s.z.toFixed(1),ho:+ho.toFixed(1),bajo,fin}),
  paso(dt,m={}){ev=[];if(fin)return ev;dt=DT=min(dt,.05);t+=dt;tf+=dt;cam.mira(dt);golpe=max(0,golpe-dt*1.1);moja=max(0,moja-dt/1.5);for(let i=0;i<cola.length;i++)if(t>=cola[i][0]){cola.splice(i--,1)[0][1]()}
   const g=W.oG.value;if(sF)g.x+=sF*dt;
   for(const e of M.mueve(dt)){if(fase==='nada'||fase==='fondo')continue;const p=p2.set(2.2,.5,e.z).applyMatrix4(M.nave.matrixWorld);son('golpemar',{x:p.x,y:p.y,z:p.z,vol:e.f});son('cruje',{x:0,y:-1,z:2,vol:.9});golpe=max(golpe,.45*e.f);ev.push(e)}
   if(fase!=='fondo'&&fase!=='fin')borra(9*moja*moja);
   // rayos sueltos, de vez en cuando, hacia donde se mira
   if((tR-=dt)<0&&fase!=='rayo'&&fase!=='cae'&&fase!=='fondo'){rayo({rumbo:cam.yaw+az(-.75,.75),lejos:az(190,430),f:az(.75,1.05)})}
   if(fase==='nada'||fase==='fondo'){// el barco se queda atrás y se va hundiendo
    M.deriva.addScaledVector(p1.set(VIE[0],0,VIE[1]),dt*.95);if(fase==='nada'){// partido, el agua entra por el corte: la popa se levanta ardiendo, se queda de pie y se va al fondo cuando le llega la última ola
      M.cab=.30*ss(6.9,10.5,tf)+.30*ss(11,20,tf)+.42*ss(20,24.6,tf);M.esc=.16*ss(8,17,tf);M.hun=-1.1*ss(7.2,11,tf)-2.3*ss(12,21,tf)-13*ss(24.1,26.6,tf);if(tf>24.9&&M.arde){M.arde=0;M.fanales[0].v=0;son('traga',{x:0,y:0,z:0,vol:1.6,tono:.7})}}}
   if(fase==='cubre'){if(t>4.2&&anda<.4&&!hint){hint=1;di(ctx.T?ctx.T('Desliza el pulgar izquierdo: anda hacia la luz.','Anda hacia la luz: W A S D.'):'Anda hacia la luz.',4200)}if(t>6.8&&anda<.4)K.lleva=1;if(!K.ola&&s.z<8.3){K.ola=1;const z=s.z-2.3;M.lamina(1,z,1);M.barre(z,1.3);M.susto(1);M.salpica(ancho(z)-.05,z+.6,1.3);en(.12,()=>M.salpica(ancho(z-1.6)-.05,z-1.6,1.1));son('golpemar',{x:C.position.x+2,y:C.position.y,z:C.position.z-1,vol:1.3});son('cruje',{x:0,y:0,z:4});golpe=1;ctx.vibra?.([50,30,60]);en(.45,()=>{vx-=1.7;baja=1.1})}
    // la segunda: más grande, por la otra banda, y tumba
    if(K.ola===1&&s.z<6.6){K.ola=2;rayo({rumbo:PI+.5,lejos:230,f:1});en(.5,()=>{const z0=s.z-1.5;M.lamina(-1,z0,1.75);M.barre(z0,1.6,-1);M.susto(1.3);for(const z of[z0+1.3,z0-1.2])M.salpica(-ancho(z)+.05,z,1.5,3.5);en(.42,()=>{moja=1;golpe=1.2});son('golpemar',{x:C.position.x-2,y:C.position.y,z:C.position.z-1.5,vol:1.6,tono:.85});son('cruje',{x:0,y:-1,z:3,vol:1.3});golpe=1.25;ctx.vibra?.([80,30,90]);en(.4,()=>{vx+=2.2;baja=2.0})});en(1.5,()=>son('tos',{vol:.7}))}
    if(s.z<5.0||t>27){pasa('busca');cu.o.visible=true;F2.v=1}}
   if(fase==='busca'){if(!K.voz1&&q.z>-3.6){K.voz1=1;dice('quien','«¿Quién hay ahí?»',1.1,boca())}if(K.voz1&&cam.toca>1.6)miraA(atan2(q.x-s.x,q.z-s.z),.03,1.3);if(K.ya||tf>17){pasa('pregunta');const d=dice('quien','«¿Quién hay ahí?»',1.1,boca());en(max(1.75,d+.7),()=>fase==='pregunta'&&di(ctx.T?ctx.T('Dos toques: contesta.','Dos toques, o F: contesta.'):'Dos toques: contesta.',4200))}}
   if((fase==='pregunta'||fase==='nadie')&&cam.toca>.8)miraA(atan2(q.x-s.x,q.z-s.z),.02,1.7);if(fase==='pregunta'&&tf>6)contesta();
   if(fase==='rayo'){// los ojos suben al palo, sin perder a Caricles por abajo; al final bajan con la verga que llega
    const u=(tf-CAE)/DURA,ba=sin(ss(.22,.75,tf)*PI)*.05;caeA=u<0?.02*ss(.3,1,tf):1.33*(.17*u+.83*max(0,u)**2.7);miraA(atan2(-s.x*.75,-1.5-s.z),u>.72?-.13:-.19);M.palo.rotation.set(caeA,.10*max(0,u),.10*ss(-.2,.5,u)*(1-.6*ss(.5,1,u))+ba);M.cab=-.30*ss(.1,1,u);if(u>=.985)alAgua()}
   if(fase==='cubre'||fase==='busca'||fase==='pregunta'||fase==='nadie'||fase==='rayo'){cubierta(dt,m);caricles(dt)}
   if(fase==='cae'){caricles(dt);M.cab=-.30*(1-ss(.4,1.8,tf));M.esc=.17*ss(0,.8,tf);const u=max(0,tf-NEG);p1.set(-ancho(ZB)-1.15-2.5*u,1.95+.9*u-4.1*u*u,ZB+.35+.5*u).applyMatrix4(M.nave.matrixWorld);C.position.copy(p1);p2.set(-ancho(ZB)+.6,1.55-.2*u,ZB-.35).applyMatrix4(M.nave.matrixWorld);mZ.lookAt(p1,p2,yo.set(0,1,0));C.quaternion.setFromRotationMatrix(mZ).multiply(qa.setFromEuler(E3.set(.10,0,.10+.42*u,'YXZ')));
    const y=C.position.y-M.marEn(C.position.x,C.position.z);pinta('#000',tf<NEG?1:ss(.55,.12,y));if(y<.12||u>1.5)alMar()}
   if(fase==='nada'){let ve=max(ss(.45,0,tf),tf>.5?.92*ss(.16,.05,abs(K.eb)):0);if(tf>1.8&&tf<3.4&&cam.toca>1)miraA(A0,-.02);M.fuego=lp(.9,1.6,ss(4,26,tf));
    const so_=pw[0]*VIE[0]+pw[1]*VIE[1];if(K.vo){const n=M.nave.position,ve_=tf<K.vo;if(ve_){m={};quieto=0}/* vuelve la cabeza al ruido y luego al fuego. Si toca la vista, ni una cosa ni la otra */const r_=miraA(ve_?atan2(n.x-pw[0],n.z-pw[1]):A0,ve_?-.06:-.02);if(r_<0||r_&&!ve_||tf>K.vo+3)K.vo=0}
    // la última: sale de detrás del barco, lo levanta ardiendo, y los ojos se vuelven a ella antes de que llegue
    if(!K.ult&&tf>22.5){K.ult=1;g.set(so_-78,9.4,8);sF=15.5;son('golpemar',{x:C.position.x-VIE[0]*30,y:3,z:C.position.z-VIE[1]*30,vol:2,tono:.6})}
    if(K.ult){const d=so_-g.x;amb({temporal:1.6},.8);if(d<62){if(!K.fija){di('',0);for(const f of M.flotan)if((f.x-pw[0])*VIE[0]+(f.z-pw[1])*VIE[1]<1)f.o.visible=false}K.fija=1;m={};quieto=0;if(!K.suya&&miraA(A0+PI,lp(-.03,-.16,ss(40,16,d)))<0)K.suya=1;for(const[i,x]of[[1,46],[2,35],[3,26]])if(d<x&&(K.cr||0)<i){K.cr=i;if(i===2)rayo({rumbo:A0+.75,lejos:300,f:1.25});for(const l of[-1,1]){const a=l*az(2,8),x_=pw[0]-VIE[0]*(d-1)-VIE[1]*a,z_=pw[1]-VIE[1]*(d-1)+VIE[0]*a;M.salta({x:x_,y:M.marEn(x_,z_)+.2,z:z_},{x:VIE[0]*12,y:3,z:VIE[1]*12},1.8)}}}
     if(d<40)ho=min(ho,.1);if(d<17)ho=max(ho,1.9*ss(16.5,12.5,d));ve=max(ve,ss(15.2,12.4,d));if(d<12)alFondo()}
    if(fase==='nada')pinta('#03151a',ve);agua(dt,m)}
   if(fase==='fondo'){const u=tf;ho=.1+6.2*(1-exp(-u*.62));hinc=1.15*sin(min(u,2.6)*1.25)*exp(-u*.42);cam.yaw+=dt*.55*exp(-u*.6);cam.pit+=(lp(.20,-.66,ss(.4,2.4,u))-cam.pit)*(1-exp(-dt*2.2));agua(dt,{});const o=.38*ss(1.8,4.6,u)+.62*ss(4.6,7.4,u);pinta(o>0?'#00080b':'#03151a',max(ss(.55,.05,u),o))}
   // ---- debajo o encima: lo que se oye cambia de golpe ----
   {const b=C.position.y<M.marEn(C.position.x,C.position.z)-.02;if(b!==bajo){bajo=b;if(fase==='nada'){if(b){if(tBajo>1)son('burbujas',{vol:.7});tBajo=0}else{son('brazada',{vol:1.2});if(tBajo>1.1)son('boquea',{vol:1.1})}}}tBajo+=dt;if(fase!=='fondo'&&fase!=='fin'){const f=ss(0,2.5,t);amb(b?{temporal:.12,lluvia:0,jarcia:0,cuaderna:0,sordo:1}:{temporal:.95*f*(fase==='nada'?1:.8),lluvia:(fase==='nada'?.5:.85)*f,jarcia:(fase==='nada'?.25:.8)*f,cuaderna:fase==='nada'?0:.9*f,sordo:0},b?.06:.12)}}
   if(so){so.oyente?.(C.position.x,C.position.y,C.position.z,cam.yaw);so.ambiente?.({mar:0,viento:bajo?0:.55,nube:bajo?0:.35,fuego:0,dia:0,alba:0,tension:fase==='fondo'?.6:0})}
   {const f=C.aspect<1?74:62;if(K.fov!==f||abs(C.fov-f)>.1){K.fov=C.fov=f;C.near=fase==='nada'||fase==='fondo'?.05:C.near;C.updateProjectionMatrix()}}
   return ev},
  doble(){return contesta()},toque(){return false},abajo(){},arriba(){},agacha(){},
  gira(dx,dy){if(fase==='rayo'||fase==='cae'||fase==='fondo')return;const k=fase==='pregunta'||fase==='nadie'?.35:1;cam.yaw-=dx*k;cam.pit=cl(cam.pit+dy*k,-.85,.75)},
  tira(){velo.remove();borra(0);amb({temporal:0,lluvia:0,jarcia:0,cuaderna:0,sordo:0},.3);for(const m of br)m.tira();cola=[];M.deriva.set(0,0,0)}};
 R.paso(1/60);return R}
