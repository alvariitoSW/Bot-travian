// «Un minuto al timón»: una prueba suelta. Llevas un barco de cuarenta remos por tres olas. Las cuentas, en timon-reglas.js; el barco, en barco.js con la gente de boga.js.
import * as T from 'three';import {crea} from './motor.js';import {barco,VIE,borda,ancho} from './barco.js';import {tripulacion} from './boga.js';import {travesia,ang,CAUSA} from './timon-reglas.js';import {sonido} from './sonido.js';import {sumaMarPoco} from './ruidos-mar.js';import {talla,fuerza} from './fuerza.js';import {despensa,insiste} from './datos.js';import {vibra} from './manos.js';import {cl,ss,lp} from './terreno.js';
const $=i=>document.getElementById(i),q=new URLSearchParams(location.search),{min,max,exp,sin,cos,abs,PI,sign,atan2,random}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),espera=()=>new Promise(r=>requestAnimationFrame(r)),t0=performance.now();
const movil=matchMedia('(pointer:coarse)').matches&&min(screen.width,screen.height)<760,poco=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,lee=despensa(insiste(window.NOSALA_LEE||(async f=>{const r=await fetch('datos/'+f);if(!r.ok)throw new Error('Falta '+f);return r.arrayBuffer()})));
let db=null;const base=(async()=>{try{db=await window.claude?.use?.('db')}catch{}})();
const cv=document.createElement('canvas');$('lz').append(cv);
// ---- cuánto dibuja: lo mismo que el juego ----
const TARJETA=(()=>{try{const g=document.createElement('canvas').getContext('webgl2'),x=g.getExtension('WEBGL_debug_renderer_info'),n=g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER);g.getExtension('WEBGL_lose_context')?.loseContext();return String(n)}catch{return''}})();
const asp=()=>innerWidth/max(1,innerHeight),fijo=+q.get('h')||0,T0=talla(TARJETA,movil,Math.round(innerHeight*(devicePixelRatio||1)*Math.sqrt(cl(asp(),.45,2.4)*9/16))),CAL=+(q.get('c')||T0.calidad),F_=fuerza({base:fijo||T0.base,techo:fijo||T0.techo,det:1});
const tam=()=>{const a=cl(asp(),.4,2.6),k=F_.alto*F_.alto*16/9,h=Math.round(Math.sqrt(k/a)/2)*2;return[Math.round(h*a/2)*2,h]};
const Y=tripulacion(),[w0,h0]=tam(),M=await crea({canvas:cv,lee,ancho:w0,alto:h0,sitio:barco({calidad:CAL,boga:Y})}).catch(e=>{$('em').textContent='No ha podido abrirse';throw e});
const C=M.cam,W=M.W,FO=M.nave;M.suave=poco;M.navega=true;M.costa.visible=false;M.usa();
const mide=()=>{const[w,h]=tam();M.mide(w,h);C.fov=C.aspect<1?70:56;C.near=.08;C.updateProjectionMatrix()};mide();addEventListener('resize',mide);
// ---- los tres fardos, claros y atados, en el pasillo ----
const FZ=[-6.9,-5.0,-3.1],mA=M.casco.material,caja=(()=>{const m=M.malla();m.caja([0,.46,0],[1.02,.86,1.25],3,{a:1.6});for(const z of[-.33,.33]){m.caja([0,.46,z],[1.07,.91,.06],1,{a:.5})}m.caja([0,.46,0],[1.07,.91,.06],1,{a:.5});return m.geo()})(),fardos=FZ.map((z,i)=>{const o=M.pon(caja,mA.clone(),0,FO);o.material.uniforms=mA.uniforms;return{o,z,i}});
// el lienzo claro de los fardos: que se vean de noche
fardos.forEach(f=>f.o.material.fragmentShader=f.o.material.fragmentShader.replace('c=vec3(.23,.185,.125)*(.55+.45*h)','c=vec3(.46,.40,.30)*(.85+.04*h)'));
// ---- las rocas del final ----
const rocas=new T.Group();M.e.add(rocas);rocas.visible=false;{const m=M.malla();let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(const[x,z,h,R]of[[-3,44,11,5],[7,50,17,6.5],[-12,54,20,8],[17,60,23,9],[-24,66,28,11],[1,70,30,12],[30,74,34,13],[-40,82,40,15],[12,38,5,3],[-9,36,4,2.6]]){const n=9,F=[];for(let j=0;j<=5;j++){const u=j/5;F.push(Array.from({length:n+1},(_,i)=>{const a=i%n/n*2*PI,q=R*(1-u)**.8*(.7+.6*r())+.12;return m.v([x+cos(a)*q+u*h*.12,-6+u*(h+6)*(.93+.14*r()),z+sin(a)*q],[cos(a)*.9,.35,sin(a)*.9],[a*R,u*h],0,1)}))}for(let j=0;j<5;j++)for(let i=0;i<n;i++)m.c(F[j][i],F[j][i+1],F[j+1][i+1],F[j+1][i])}
 const mr=M.costa.children[0].material.clone();mr.uniforms=M.costa.children[0].material.uniforms;mr.side=2;M.pon(m.geo(),mr,0,rocas)}
// ---- la luz del horizonte: a donde hay que llevar la proa en la calma ----
const lej=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,226,170,1)');g.addColorStop(.14,'rgba(255,196,110,.95)');g.addColorStop(.32,'rgba(255,140,50,.28)');g.addColorStop(1,'rgba(255,110,30,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),blending:T.AdditiveBlending,depthWrite:false,fog:false,transparent:true}));s.renderOrder=7;M.e.add(s);return s})();
// ---- lo que se oye ----
let so=null,mar=null;const son=(n,o)=>{try{so?.pon(n,o)}catch{}},amb=(o,s=.5)=>{if(mar)for(const k in o)mar[k]?.(o[k],s)};
// ---- lo que se escribe: muy corto, y se va ----
const di=t=>{const a=$('av');if(t)a.textContent=t;a.classList.toggle('ve',!!t)};
// ---- el mando: pulgar izquierdo o A y D, el timón; derecho o W, remar ----
const TE={},DE=new Map();let tecla=0,ult='raton';const RAN=()=>cl(innerWidth*.19,60,120);
const timon=()=>{for(const d of DE.values())if(d.iz)return cl((d.x-d.x0)/RAN(),-1,1);return tecla},rema=()=>{if(TE.w||TE[' ']||TE.arrowup)return true;for(const d of DE.values())if(!d.iz)return true;return false};
const te=$('t');te.addEventListener('pointerdown',e=>{e.preventDefault();ult=e.pointerType;DE.set(e.pointerId,{iz:e.clientX<innerWidth*.5,x0:e.clientX,x:e.clientX});try{te.setPointerCapture(e.pointerId)}catch{}if(e.clientX>=innerWidth*.5)M.toque=1});te.addEventListener('pointermove',e=>{const d=DE.get(e.pointerId);if(!d)return;d.x=e.clientX;const R=RAN();/* si se pasa, el centro le sigue: volver responde enseguida */d.x0=cl(d.x0,d.x-R*1.1,d.x+R*1.1)});for(const n of['pointerup','pointercancel'])te.addEventListener(n,e=>DE.delete(e.pointerId));te.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowleft','arrowright',' '].includes(k)&&vivo)e.preventDefault();if(!e.repeat){TE[k]=1;ult='teclado';if(k==='w'||k===' '||k==='arrowup')M.toque=1}});addEventListener('keyup',e=>{delete TE[e.key.toLowerCase()]});addEventListener('blur',()=>{for(const k in TE)delete TE[k];DE.clear()});
const tactil=()=>ult==='touch'||movil;
// ---- la partida ----
let S,vivo=false,K,cola=[],tr,med=[],ff=[],veces=0,carga=0;const en=(s,f)=>cola.push([K.t+s,f]),p1=V(),p2=V(),qa=new T.Quaternion(),qb=new T.Quaternion(),E3=new T.Euler(),UP=V(0,1,0);
function nueva(){S=travesia({rumbo:.42});cola=[];ff=[];med=[];K={t:0,yaw:-.25,pit:0,rl:0,cy:0,vy:0,golpe:0,av:0,gira:0,rema:0,pR:0,fov:0,neg:0,caen:[]};W.dG.value.set(...VIE);W.oG.value.set(-999,0,9);W.kA.value=S.kA;M.deriva.set(0,0,0);M.rumbo=S.g;M.esc=M.cab=0;M.hun=-.72;M.fuego=.34;M.FU.set(6,3.2,175);M.agacha=0;M.costa.visible=rocas.visible=false;M.lluvia.visible=false;M.fanal=[-.75,4.5,-1.6];M.fanales[0].v=.12;M.fanales[1].v=1;M.CAB[9].r=0;for(const f of fardos){FO.add(f.o);f.o.visible=true;f.o.position.set(0,0,f.z);f.o.rotation.set(0,0,0);f.o.scale.setScalar(1);f.fase=0}for(let i=0;i<30;i++)M.mueve(1/20);Y.mueve(0,.7,0);$('ne').style.opacity=0}
/** un fardo se suelta: resbala, salta la borda y se queda en el mar, detrás */
const suelta=(i,l)=>{const f=fardos[i];f.fase=1;f.t=-.45;f.l=l;f.v=0;son('restalla',{x:FO.position.x,y:3,z:FO.position.z})};
const mueveFardos=dt=>{for(const f of fardos){if(!f.fase)continue;f.t+=dt;const o=f.o;if(f.fase===1){if(f.t<0){o.rotation.z=-f.l*.12*sin(f.t*30);continue}const u=f.t/1.15,B=ancho(f.z)+1.3;o.position.set(f.l*B*u**1.5,max(0,1.35*sin(min(1,u*1.05)*PI*.62))*ss(0,.4,u),f.z-.5*u);o.rotation.set(.25*u,.5*u,-f.l*1.9*u*u);if(u>=1){f.fase=2;FO.updateMatrixWorld();M.e.attach(o);f.vx=f.l*3.2*cos(S.g)+sin(S.g)*S.v*.6;f.vz=-f.l*3.2*sin(S.g)+cos(S.g)*S.v*.6;f.vy=.4}}
  else{const y=M.marEn(o.position.x,o.position.z)-.35;if(f.fase===2){f.vy-=9.8*dt;o.position.x+=f.vx*dt;o.position.z+=f.vz*dt;o.position.y+=f.vy*dt;o.rotation.x+=dt*1.2;if(o.position.y<y){f.fase=3;f.b=0;son('golpemar',{x:o.position.x,y,z:o.position.z,vol:1.2,tono:1.15});M.salta({x:o.position.x,y:y+.4,z:o.position.z},{x:0,y:6,z:0},1.4);M.salta({x:o.position.x,y:y+.3,z:o.position.z},{x:f.vx*.4,y:4,z:f.vz*.4},1.1)}}else{f.b+=dt;o.position.x+=VIE[0]*.9*dt;o.position.z+=VIE[1]*.9*dt;o.position.y=y+.25*sin(f.b*1.7)*exp(-f.b*.2);o.rotation.z+=(.25*sin(f.b*1.3)-o.rotation.z)*dt*2}o.updateMatrix()}}};
const LUZ=()=>atan2(M.FU.x-S.x,M.FU.z-S.z),luz=t=>{const v=ss(21,16,t);lej.visible=v>.01;lej.position.set(M.FU.x,M.FU.y+1.6,M.FU.z);lej.scale.setScalar(21*(.9+.16*sin(t*3.1)));lej.material.opacity=v};
const rayo=(rumbo,lejos,f=1,tru=1)=>{M.rayo({rumbo,lejos,f});en(.35+lejos/420,()=>son('trueno',{x:C.position.x+sin(rumbo)*60,y:30,z:C.position.z+cos(rumbo)*60,vol:tru,tono:lp(1.05,.85,lejos/400)}))};
const enNave=(x,y,z)=>p1.set(x,y,z).applyMatrix4(FO.matrixWorld);
function suceso(e){
 if(e.t==='palada'){const f=.5+.6*e.f;for(const s of[-1,1]){const p=enNave(s*4,0,1);son('brazada',{x:p.x,y:p.y,z:p.z,vol:f*1.15,tono:.62+.1*e.f})}const p=enNave(0,0,-3);son('golpemar',{x:p.x,y:p.y,z:p.z,vol:.16+.30*e.f,tono:1.9});K.pal=1}
 if(e.t==='sale'){const p=enNave(0,.5,-5);son('cruje',{x:p.x,y:p.y,z:p.z,vol:.22+.3*e.f,tono:1.1})}
 if(e.t==='aviso'){const O=e.ola,n=O.n;rayo(O.de,n==='ultima'?330:260,1.2);en(1.4,()=>rayo(O.de+.12,300,.9,.6));if(n==='lado')en(3.3,()=>rayo(O.de-.2,280,.8,.5));en(n==='ultima'?6.5:5.4,()=>rayo(O.de-.15,300,1,.7));if(n==='ultima')amb({temporal:1.25},4)}
 if(e.t==='llega'){const O=e.ola,l=e.lado;K.dicho=e.bien?'¡Bien!':'';if(e.bien)en(1.3,()=>K.dicho='');else{en(1,()=>K.dicho=CAUSA[e.causa][0]);en(3.6,()=>K.dicho='')}if(O.n==='ultima'){if(e.bien)K.ar=1;else en(1.8,()=>K.ar=1);if(!e.bien){M.lamina(l,-3,1.6);M.barre(-3,1.5,l);M.susto(1.2);K.golpe=1;suelta(O.i,-l)}return}
  if(e.bien){M.susto(.35);K.sube=1;for(const s of[-1,1])M.salpica(s*(ancho(9)-.05),8.5,1.1,s*4);const p=enNave(0,0,9);son('golpemar',{x:p.x,y:p.y,z:p.z,vol:.9});vibra?.(30)}
  else{const m=e.mal,z=-1.5;K.golpe=1.1+.5*m;/* entra por la banda de la ola y sale por la otra, con el fardo */M.lamina(l,z,1.2+.7*m);M.barre(z,1.5,l);en(.10,()=>{M.barre(z,1.5,l);for(const k of[2.4,-.6,-3.6])M.salpica(l*(ancho(k)-.05),k,1.6,-l*6*cos(S.g))});M.susto(1.5);const p=enNave(l*3,1,-6);son('golpemar',{x:p.x,y:p.y,z:p.z,vol:1.7,tono:.8});son('cruje',{x:p.x,y:p.y,z:p.z,vol:1.3});vibra?.([90,30,140]);en(.45,()=>suelta(O.i,-l));en(.7,()=>rayo(S.g-l*.7,260,1,.8))}}
 if(e.t==='fin')acaba()}
function paso(dt){if(!vivo)return;K.t+=dt;for(let i=0;i<cola.length;i++)if(K.t>=cola[i][0]){cola.splice(i--,1)[0][1]()}
 const a=(TE.d||TE.arrowright?1:0)-(TE.a||TE.arrowleft?1:0);tecla+=cl(a-tecla,-dt*(a?4.5:7),dt*(a?4.5:7));const ti=timon(),re=rema()||M.toque;M.toque=0;
 const E=S.paso(dt,{timon:ti,rema:!!re}),O=S.ola,su=poco(),t=S.t;for(const e of E)suceso(e);if(!vivo)return;
 // ---- pistas: solo si hace falta ----
 if(abs(ti)>.3)K.gira+=dt;if(re)K.rema+=dt;if(t>1.4&&K.gira<.5&&!K.h1){K.h1=1;di(tactil()?'Pulgar izquierdo, a la derecha: lleva la proa a la luz del horizonte':'Tecla D, a la derecha: lleva la proa a la luz del horizonte')}if(K.h1===1&&(abs(ang(LUZ()-S.g-S.w*1.5))<.09||t>10)){K.h1=2;di('');if(t<10){K.dicho='¡Bien!';en(1.3,()=>K.dicho='')}}if(t>10.5&&K.rema<.2&&!K.h2&&!K.dicho){K.h2=1;di(tactil()?'Mantén el pulgar derecho: reman, y el barco gira antes':'Mantén W o espacio: reman, y el barco gira antes')}if(K.h2===1&&(K.rema>.7||t>15.2)){K.h2=2;di('')}{const g=S.grito||K.dicho||'';if(g!==K.gr){K.gr=g;di(g)}}
 // ---- la mar, el barco y su gente ----
 W.kA.value=S.kA;M.deriva.set(S.x,0,S.z);M.rumbo=S.g;M.esc=S.esc*.52+S.w*S.v*.16;if(O){W.dG.value.set(O.dx,O.dz);const h=O.alto*ss(150,125,O.d)*(O.n==='ultima'?1:ss(-75,-50,O.d));W.oG.value.set(S.x*O.dx+S.z*O.dz-O.d-.74*h,h,O.largo)}else W.oG.value.y=0;
 M.lluvia.visible=t>13;M.fuego=.34*ss(21,16,t);M.fanales[0].v=lp(.12,1.7,ss(12,20,t));luz(t);for(const e of M.mueve(dt)){const p=enNave(0,0,e.z);son('golpemar',{x:p.x,y:p.y,z:p.z,vol:e.f*.8});K.golpe=max(K.golpe,.35*e.f)}
 Y.mueve(S.fase,lp(.62,1,S.fuerza)*(S.cansado?.75:1),S.cana);{const p=enNave(-1.75,2.35,-8.6);M.fanales[1].g.position.copy(p)}mueveFardos(dt);
 // ---- arriba del todo: las rocas ----
 if(K.ar===1){K.ar=2;en(.35,()=>{/* al otro lado de la ola; si vas de través, a medio camino de la proa */const g=S.g+cl(S.rel,-.6,.6);rocas.visible=M.costa.visible=true;rocas.position.set(S.x,-3,S.z);rocas.rotation.y=g;const r=g-atan2(VIE[0],VIE[1]);M.costa.rotation.y=r;M.costa.position.set(S.x-sin(g)*85,0,S.z-cos(g)*85);rayo(g+.12,190,.95,1.3);K.golpe=.5});en(1.25,()=>rayo(S.g-.3,230,1.0,1.2));K.cae=.001}
 if(K.cae)K.cae+=dt;M.cab=K.cae?.42*ss(.3,2.6,K.cae):0;
 // ---- los ojos: detrás del timonel. Se vuelven un poco hacia la ola que viene, y el horizonte se inclina menos que el barco ----
 /* y al perderse un fardo se va con él hasta que cae al agua */let cae=null;for(const f of fardos)if(f.fase&&f.t>-.3&&(f.fase<3||f.b<.7))cae=f;if(cae)cae.o.getWorldPosition(p2);
 const ver=O&&(O.d>4||K.ar)?S.rel:!O&&t<13?ang(LUZ()-S.g):0,tope=C.aspect<1?.24:.52,yw=cae?cl(ang(atan2(p2.x-C.position.x,p2.z-C.position.z)-S.g),-.85,.85):(O&&O.juicio&&!O.juicio.bien&&!K.ar?0:cl(ver*.72,-tope,tope))-S.w*.9;K.yaw+=(yw-K.yaw)*(1-exp(-dt*(cae?4.2:O&&t-O.aviso<2.5?2.2:3)));
 const F=M.F;K.vy+=((F.y-K.cy)*26-K.vy*8.5)*dt;K.cy+=K.vy*dt;const flo=su?0:cl(F.y-K.cy,-.9,.9)*.5;K.golpe=max(0,K.golpe-dt*1.1);const g=su?0:K.golpe*K.golpe*.05,tk=K.t;
 K.pR+=((S.fase%1<.42?1:0)*(.3+.7*S.fuerza)-K.pR)*(1-exp(-dt*7));
 p1.set(.66,(C.aspect<1?3.25:3.45)-flo,-13.35+(su?0:K.pR*.10)).applyMatrix4(FO.matrixWorld);C.position.copy(p1);C.position.y=max(p1.y,M.marEn(p1.x,p1.z)+1.7);C.position.x+=g*sin(tk*41);C.position.y+=g*sin(tk*53+1);
 K.pit+=((O&&O.n==='ultima'?.10*ss(70,30,O.d):0)-(K.cae?.24*ss(.4,1.6,K.cae):0)-K.pit)*(1-exp(-dt*2.5));
 // rumbo entero, cabeceo a medias, balanceo un tercio
 qb.setFromAxisAngle(UP,S.g+K.yaw+PI);E3.set(-(F.px+(M.cab||0))*(su?.62:.86)-(C.aspect<1?.115:.185)+K.pit+g*.5*sin(tk*37),0,-(F.rz+M.esc)*(su?0:.34)*cos(K.yaw)+g*.7*sin(tk*29),'XYZ');C.quaternion.copy(qb).multiply(qa.setFromEuler(E3));
 {const f=(C.aspect<1?70:56)+(su?0:4.5*ss(3.4,4.8,S.v)+cl(-F.vy,0,4)*1.3);K.fov+=(f-K.fov)*(1-exp(-dt*3));if(abs(C.fov-K.fov)>.05){C.fov=K.fov;C.updateProjectionMatrix()}}
 if(so){so.oyente?.(C.position.x,C.position.y,C.position.z,S.g);const k=ss(.08,.7,S.kA),c=O?ss(60,10,abs(O.d)):0;amb({temporal:.18+.75*k+.35*c,lluvia:.8*ss(13,20,t),jarcia:.6*k,cuaderna:.35+.6*k,sordo:0},.3)}
 if(t>S.hasta-.6)$('ne').style.opacity=1}
function acaba(){vivo=false;$('ne').style.opacity=1;di('');amb({temporal:0,lluvia:0,jarcia:0,cuaderna:0},.25);son('parte',{x:C.position.x,y:C.position.y,z:C.position.z,vol:2});vibra?.([160,40,240]);const n=S.fardos.reduce((a,b)=>a+b);$('qu').textContent=n===3?'Los tres fardos siguen a bordo.':n===2?'Has salvado dos fardos de tres.':n===1?'Has salvado un fardo de tres.':'El mar se ha llevado los tres fardos.';{const i=S.olas.findIndex(o=>!o.bien);$('po').textContent=i<0?'':`La ${['primera','segunda','tercera'][i]} ola ${CAUSA[S.olas[i].causa][1]}`}veces++;apunta('fin');setTimeout(()=>{$('fi').hidden=false;$('ot').focus({preventScroll:true})},1500)}
// ---- se apunta solo, como en el juego; sin base de datos, calla ----
const ID='p'+random().toString(36).slice(2,9);let vn=0;async function apunta(que){try{await base;if(!db)return;const f=new Date().toISOString();await db.doc('timon/'+f.replace(/[^0-9]/g,'').slice(0,17)+(vn++%10)).set({fecha:f,sesion:ID,que,vez:veces,datos:JSON.stringify({olas:S.olas,fardos:S.fardos,carga,mando:ult,llamadas:M.r.info.render.calls,triangulos:M.r.info.render.triangles}),ff:JSON.stringify(ff.slice(-40)),alto:F_.alto,calidad:CAL,tarjeta:TARJETA,ventana:innerWidth+'x'+innerHeight,movil})}catch(e){console.warn(e)}}
// ---- cada imagen ----
let ta=0,seg=0,sn=0,quieto=false;function cuadro(n){requestAnimationFrame(cuadro);if(quieto)return;const real=min(1,(n-ta)/1000);ta=n;if(document.hidden)return;
 if(vivo){if(real<1){seg+=real;sn++;if(seg>=4){ff.push([Math.round(S.t),+(sn/seg).toFixed(1),F_.alto]);seg=sn=0}med.push(min(real,.5));if(med.length>=50){const m=med.reduce((a,b)=>a+b)/med.length;med=[];if(F_.mira(m))mide()}}
  let d=min(real,.12);while(d>1e-4){const h=min(d,1/30);paso(h);d-=h}M.dibuja(real)}
 else if(!K.fijo){const d=min(real,.05);if($('ini').hidden)return;K.t+=d;S.t=0;S.fase+=d*.44;M.mueve(d);M.F.rz+=0;Y.mueve(S.fase,.62,0);mira0();M.dibuja(d)}}
const mira0=()=>{luz(0);p1.set(.66,C.aspect<1?3.25:3.45,-13.35).applyMatrix4(FO.matrixWorld);C.position.copy(p1);{const p=enNave(-1.75,2.35,-8.6);M.fanales[1].g.position.copy(p)}qb.setFromAxisAngle(UP,S.g+PI);C.quaternion.copy(qb).multiply(qa.setFromEuler(E3.set(-(C.aspect<1?.115:.185)-M.F.px*.6,0,0)))};
document.addEventListener('visibilitychange',()=>{if(document.hidden)so?.pausa?.();else so?.sigue?.()});
const empieza=()=>{so?.ctx.resume?.();so?.sigue?.();$('ini').hidden=$('fi').hidden=true;te.focus({preventScroll:true});nueva();seg=sn=0;vivo=true};
nueva();mira0();M.dibuja(0);window.TIMON={M,get S(){return S},get K(){return K},paso,dibuja:()=>M.dibuja(0),empieza,Y,F_,rocas,para:v=>quieto=v,carga:()=>carga,get so(){return so}};requestAnimationFrame(cuadro);
try{so=await sonido({lee});mar=await sumaMarPoco(so,async v=>{await espera();return v})}catch(e){console.warn('sin sonido',e)}
carga=Math.round(performance.now()-t0);$('em').disabled=false;$('em').textContent='Empezar';$('em').onclick=$('ot').onclick=empieza;
