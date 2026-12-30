// El cuento del viejo: su cara, el fuego, y del fuego una vasija que gira con el gigante pintado. Manda la cámara mientras dura. Cada escena dura lo que dure su voz;
// si el archivo de una voz falta (datos/voz-viejo-v1.mp3 … v8), la escena guarda su hueco y va el subtítulo.
import * as T from 'three';import {vasija,CAPA} from './vasija.js';import {HABLAN} from './voces.js';
const {sin,cos,min,max,exp,PI,atan2,hypot}=Math,V=T.Vector3,ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)},lp=(a,b,k)=>a+(b-a)*k;
/** [voz, segundos si falta la voz, [parte de la frase en que entra, subtítulo]…] */
const FRASES=[['v1',2.0,[0,'Hazme sitio, hijo.']],
 ['v2',6.6,[0,'Un hombre se metió en la cueva de un gigante.'],[.52,'El gigante tenía un solo ojo, y un rebaño.']],
 ['v3',7.0,[0,'«¿Quién eres tú?», preguntó el gigante.'],[.45,'Y Odiseo, que era muy listo, le dijo: «Nadie».']],
 ['v4',4.2,[0,'Esa noche le quemaron el ojo con una estaca.']],
 ['v5',5.0,[0,'Gritó: «¡Nadie me mata!»'],[.52,'Y nadie fue a ayudarle.']],
 ['v6',6.4,[0,'Se escaparon agarrados a la tripa de los carneros.'],[.58,'Él los iba palpando, uno por uno.']],
 ['v7',5.4,[0,'Al más grande le dijo: «Carnero mío,'],[.60,'¿por qué hoy sales el último?»']],
 ['v8',4.0,[0,'Desde entonces no ve.'],[.56,'Pero oye.']]];
const GIRO=1.05,ENTRA=2.1,DE_V8=.56;   // segundos de vuelta entre escena y escena; los que se ve la vasija entera al llegar; dónde se parte la última frase si no hay voz: la vasija, y otra vez su cara
// la letra del cuento va abajo, en la franja oscura que le deja la vasija: arriba taparía las caras
const HOJA='html[data-cuento] #voz{top:auto;bottom:max(4.4vh,calc(env(safe-area-inset-bottom) + 10px));font-size:clamp(18px,2.5vw,27px);line-height:1.3}html[data-cuento] #dice{bottom:auto;top:max(5vh,env(safe-area-inset-top))}html[data-cuento] #sal{bottom:auto;left:auto;right:12px;top:max(12px,env(safe-area-inset-top));transform:none}',
 letrero=si=>{const d=globalThis.document;if(!d)return;clearTimeout(letrero.r);if(si){if(!d.getElementById('hoja-cuento')){const h=d.createElement('style');h.id='hoja-cuento';h.textContent=HOJA;d.head.append(h)}d.documentElement.dataset.cuento='1'}else letrero.r=setTimeout(()=>{delete d.documentElement.dataset.cuento},750)};
/** M = la loma; so = sonido (o null); viejo = lo que devuelve viejo.js, ya colocado; di(texto, ms) = subtítulo; lee = lector de datos/ */
export function cuento({M,so,viejo,di=()=>{},lee}){const cam=M.cam,va=vasija(M),H=M.HOGUERA,alt=M.alt,fov0=cam.fov,B={},up=new V(0,1,0);lee??=async f=>{const r=await fetch('datos/'+f);if(!r.ok)throw 0;return r.arrayBuffer()};
 // ---- voces: se piden ya; la que no esté o no se deje leer, no suena ----
 if(HABLAN&&so?.ctx)for(const[n]of FRASES)lee('voz-viejo-'+n+'.mp3').then(b=>so.ctx.decodeAudioData(b)).then(b=>{const d=b.getChannelData(0),h=Math.floor(b.sampleRate*.04),E=[];let m=1e-6;for(let i=0;i<d.length;i+=h){let s=0;for(let k=i;k<min(d.length,i+h);k+=3)s+=d[k]*d[k];E.push(s=Math.sqrt(s*3/h));m=max(m,s)}const Z=E.map(x=>min(1.2,x/m*1.7));let co=DE_V8,la=0;for(let i=Math.floor(E.length*.3),k=0;i<E.length*.85;i++){k=Z[i]<.13?k+1:0;if(k>la){la=k;co=(i+1-k*.35)/E.length}}B[n]={b,E:Z,co:la>2?co:DE_V8}}).catch(()=>{});
 let suena=null;/** suena la voz n; de y a, en segundos, si solo se quiere un trozo */
 const voz=(n,de=0,a=0)=>{calla();const q=B[n];if(!q||so.ctx.state!=='running')return;const s=so.ctx.createBufferSource(),g=so.ctx.createGain();s.buffer=q.b;g.gain.value=1.15;s.connect(g).connect(so.salida||so.ctx.destination);s.start(0,de,a||undefined);suena={s,g}},calla=()=>{if(suena){try{suena.g.gain.setTargetAtTime(0,so.ctx.currentTime,.06);suena.s.stop(so.ctx.currentTime+.3)}catch{}suena=null}},ruido=(n,o)=>{try{so?.pon?.(n,o)}catch{}};
 // cuánto abre la boca: la fuerza de la voz, o unas sílabas inventadas si no la hay
 const boca=(n,t,d)=>{if(t<0||t>d)return 0;const q=B[n];return q&&suena?q.E[Math.floor(t/.04)]||0:max(0,.45+.5*sin(t*15.7)+.35*sin(t*24.1+1))*ss(0,.12,t)*ss(d,d-.25,t)},dura=i=>max(B[FRASES[i][0]]?.b.duration||0,B[FRASES[i][0]]?0:FRASES[i][1]);
 // ---- el velo: llamas que suben y lo cierran todo; tapa el salto de la isla a la vasija; por dentro quedan brasas, nunca negro del todo ----
 const uv={k:{value:0},t:{value:0},tL:M.W?.tL||{value:null}},ve=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:uv,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 u;uniform sampler2D tL;uniform float k,t;void main(){float n=texture2D(tL,vec2(u.x*.55+.04*sin(t),u.y*.30-t*.42)).r*.6+texture2D(tL,vec2(u.x*1.4,u.y*.8-t*.8)).r*.4;float e=k*1.9-u.y*.62-n*.62;float a=smoothstep(0.,.34,e),f=smoothstep(-.10,.10,e)*(1.-smoothstep(.12,.55,e));vec3 c=mix(vec3(1.,.66,.24),vec3(.95,.20,.03),smoothstep(0.,.34,e))*f*1.05;c+=vec3(.20,.034,.005)*(.12+1.9*n*n)*smoothstep(.2,.9,e)*(1.25-.7*u.y);gl_FragColor=vec4(pow(c,vec3(.80)),max(a,f*.75));}`}));
 ve.frustumCulled=false;ve.renderOrder=99;ve.layers.enable(CAPA);ve.visible=false;M.e.add(ve);const velo=k=>{uv.k.value=k;ve.visible=k>.001};
 // ---- la cámara en la isla ----
 const p=new V(),d=new V(),m=new V(),F=new V(),P0=new V(),Q0=new V(),pon=(x,y,z,mx,my,mz,f)=>{cam.up.copy(up);cam.position.set(x,max(y,alt(x,z)+.18),z);cam.lookAt(mx,my,mz);if(cam.fov!==f){cam.fov=f;cam.updateProjectionMatrix()}},vert=cam.aspect<1;
 const rostro=()=>{const c=viejo.cara();p.lerp(c.p,p.lengthSq()?.12:1);d.lerp(c.d,d.lengthSq()?.08:1)};
 /** desde el otro lado del fuego: k 0 → 1 acerca; b 0 → 1 baja de la cara a las llamas y se mete en ellas */
 const mira=(k,b)=>{rostro();F.set(H[0],alt(...H),H[1]);const ax=F.x-p.x,az=F.z-p.z,l=hypot(ax,az)||1,ux=ax/l,uz=az/l,D=lp(1.75,1.62,k)*(1+b*.10),la=1.06*(1-b*.55);const x=F.x+ux*D-uz*la,z=F.z+uz*D+ux*la,y=F.y+lp(lp(.98,.92,k),.84,b);m.set(p.x,p.y-.05,p.z).lerp(P0.set(F.x,F.y+.74,F.z),ss(0,1,b));pon(x,y,z,m.x,m.y,m.z,lp(lp(vert?23:17,vert?15:11.5,k),vert?34:27,ss(0,1,b)))};
 /** de cerca, cara a cara: para lo último que dice */
 const cerca=k=>{rostro();const a=atan2(H[0]-p.x,H[1]-p.z)+.20-.05*k,D=(vert?.98:.80)-.10*k;pon(p.x+sin(a)*D,p.y+.015,p.z+cos(a)*D,p.x,p.y-.030,p.z,vert?27:26)};
 // ---- la cuenta de los segundos ----
 let fase=null,t=0,i=1,tf=0,dicho=-1,habl=false,sal=0,fin=false,ulti=null;const pasa=f=>{fase=f;t=0},letra=(q,pa,D)=>{const L=FRASES[q].slice(2);let k=-1;L.forEach(([a],n)=>{if(pa>=a)k=n});const id=q*10+k;if(k>=0&&id!==dicho){dicho=id;const b=L[k+1]?.[0]??1;di(L[k][1],(b-L[k][0])*D*1000+(L[k+1]?0:450))}};
 const isla=()=>{va.ve(false);cam.layers.set(0)},barro=()=>{va.ve(true);cam.layers.set(CAPA);if(cam.fov!==38){cam.fov=38;cam.updateProjectionMatrix()}},
  acaba=()=>{if(fin)return;fin=true;calla();letrero(0);velo(0);isla();cam.fov=fov0;cam.updateProjectionMatrix();viejo.habla=0;viejo.mira=null;di('',0)};
 const C={vasija:va,get corte(){return B.v8?.co},get fase(){return fase+(fase==='vasija'?i:'')},
  /** la primera frase, si quien llama prefiere tenerla con su propia cámara */
  primera(){letrero(1);habl=true;ulti={i:0,t:0};voz('v1');di(FRASES[0][2][1],2600);dicho=-1},
  /** un cuadro; devuelve true cuando se acaba. Antes, en el mismo cuadro, viejo.pon(…) */
  paso(dt){if(fin)return true;uv.t.value+=dt;t+=dt;if(fase===null){letrero(1);if(habl)pasa('cara');else{pasa('sitio');ulti=null}}
   if(sal){sal+=dt;const k=ss(0,.35,sal);if(sal<.36)velo(max(uv.k.value,k));else{acaba();return true}}
   if(fase==='sitio'){const D=dura(0);if(!ulti){ulti={i:0};voz('v1')}letra(0,min(1,t/D),D);viejo.habla=boca('v1',t-.05,D);mira(ss(0,5,t)*.5,0);if(t>D+.7){viejo.habla=0;di('',0);pasa('cara');C.k0=.5}}
   else if(fase==='cara'){const k0=C.k0||0;viejo.habla=0;mira(lp(k0,1,ss(0,2.2,t)),ss(1.0,2.6,t));if(t>.75){if(!C.ll){C.ll=1;ruido('llamarada',{vol:.8})}velo(ss(.75,1.75,t))}if(t>1.75){barro();pasa('vasija');i=1;tf=-ENTRA}}
   else if(fase==='vasija'){tf+=dt;if(tf>=0&&dicho<i*10){dicho=i*10-1;if(i<7)voz(FRASES[i][0]);else{const q=B.v8;C.co=q?q.co:DE_V8;voz('v8',0,q?q.b.duration*q.co:0);di(FRASES[7][2][1],3000);dicho=70}}
    // la última: lo que tarde en decirlo, los pasos que se acercan, y la vasija entera otra vez antes de volver
    const u8=i===7,Dv=dura(i),D=u8?max(Dv*(C.co||DE_V8),2.5)+.5:Dv,pe=min(1,(i===1?tf:max(0,tf))/D);if(tf>=0&&!u8)letra(i,min(1,tf/Dv),Dv);
    if(i===3){if(pe>.55&&!C.go){C.go=1;ruido('mazazo',{vol:.55,tono:1.15});ruido('dolor',{vol:.35,tono:.8})}}if(i===1&&pe>.5&&!C.ab){C.ab=1;ruido('aliento',{vol:.5,tono:1.05})}
    const q=u8?0:ss(D+.15,D+GIRO,tf),le=i===1?1-ss(-.85,.9,tf):u8?ss(D-.35,D+1.15,tf):0;va.pon(dt,cam,{e:i-1,ts:i===1?tf+ENTRA:max(0,tf),p:pe,q,lejos:le,luz:i===1?ss(-ENTRA-.4,-1.3,tf):1});
    velo(i===1?1-ss(-ENTRA-.15,-ENTRA+.6,tf):u8?ss(D+1.05,D+1.6,tf):0);
    if(u8){if(tf>D+1.05&&!C.l2){C.l2=1;ruido('llamarada',{vol:.6})}if(tf>=D+1.55){isla();di('',0);pasa('oye')}}else if(tf>=D+GIRO){i++;tf=0}}
   // te mira callado con la cara ya limpia, y solo entonces lo dice
   else if(fase==='oye'){const q=B.v8,Z=1.15,a=q?q.b.duration*q.co:0,D=q?q.b.duration-a:1.3,h=t-Z;velo(1-ss(.0,.55,t));viejo.mira=h<D+1.1?Q0.copy(cam.position):null;if(h>=0&&!C.di8){C.di8=1;voz('v8',a);di(FRASES[7][3][1],D*1000+900)}viejo.habla=h>=0&&h<D?(q?boca('v8',a+h,q.b.duration):boca('v8',h,D)):0;cerca(ss(0,Z+D+1.4,t));if(h>D+1.4){acaba();return true}}
   return fin},
  /** un toque: se cierra con llamas y termina en un tercio de segundo */
  salta(){if(!sal&&!fin){sal=1e-3;calla();di('',0)}},
  tira(){acaba();va.tira();ve.removeFromParent();ve.geometry.dispose();ve.material.dispose()}};
 return C}
