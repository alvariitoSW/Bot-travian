// El cuento del viejo: su cara, el fuego, y del fuego una vasija que gira con el gigante pintado. Manda la cámara mientras dura. Cada escena dura lo que dure su voz;
// si el archivo de una voz falta (datos/voz-viejo-v1.mp3 … v8), la escena guarda su hueco y va el subtítulo.
import * as T from 'three';import {vasija,CAPA} from './vasija.js';
const {sin,cos,min,max,exp,PI,atan2,hypot}=Math,V=T.Vector3,ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)},lp=(a,b,k)=>a+(b-a)*k;
/** [voz, segundos si falta la voz, [parte de la frase en que entra, subtítulo]…] */
const FRASES=[['v1',2.0,[0,'Hazme sitio, hijo.']],
 ['v2',6.6,[0,'Un hombre se metió en la cueva de un gigante.'],[.52,'El gigante tenía un solo ojo, y un rebaño.']],
 ['v3',7.0,[0,'«¿Quién eres tú?», preguntó el gigante.'],[.40,'Y Odiseo, que era muy listo, le dijo: «Nadie».']],
 ['v4',4.2,[0,'Esa noche le quemaron el ojo con una estaca.']],
 ['v5',5.0,[0,'Gritó: «¡Nadie me mata!»'],[.52,'Y nadie fue a ayudarle.']],
 ['v6',6.4,[0,'Se escaparon agarrados a la tripa de los carneros.'],[.55,'Él los iba palpando, uno por uno.']],
 ['v7',5.4,[0,'Al más grande le dijo: «Carnero mío,'],[.45,'¿por qué hoy sales el último?»']],
 ['v8',4.0,[0,'Desde entonces no ve.'],[.56,'Pero oye.']]];
const GIRO=1.05,DE_V8=.56;   // segundos de vuelta entre escena y escena; dónde se parte la última frase: la vasija, y otra vez su cara
/** M = la loma; so = sonido (o null); viejo = lo que devuelve viejo.js, ya colocado; di(texto, ms) = subtítulo; lee = lector de datos/ */
export function cuento({M,so,viejo,di=()=>{},lee}){const cam=M.cam,va=vasija(M),H=M.HOGUERA,alt=M.alt,fov0=cam.fov,B={},up=new V(0,1,0);lee??=async f=>{const r=await fetch('datos/'+f);if(!r.ok)throw 0;return r.arrayBuffer()};
 // ---- voces: se piden ya; la que no esté o no se deje leer, no suena ----
 if(so?.ctx)for(const[n]of FRASES)lee('voz-viejo-'+n+'.mp3').then(b=>so.ctx.decodeAudioData(b)).then(b=>{const d=b.getChannelData(0),h=Math.floor(b.sampleRate*.04),E=[];let m=1e-6;for(let i=0;i<d.length;i+=h){let s=0;for(let k=i;k<min(d.length,i+h);k+=3)s+=d[k]*d[k];E.push(s=Math.sqrt(s*3/h));m=max(m,s)}B[n]={b,E:E.map(x=>min(1.2,x/m*1.7))}}).catch(()=>{});
 let suena=null;const voz=n=>{calla();const q=B[n];if(!q||so.ctx.state!=='running')return;const s=so.ctx.createBufferSource(),g=so.ctx.createGain();s.buffer=q.b;g.gain.value=1.15;s.connect(g).connect(so.salida||so.ctx.destination);s.start();suena={s,g}},calla=()=>{if(suena){try{suena.g.gain.setTargetAtTime(0,so.ctx.currentTime,.06);suena.s.stop(so.ctx.currentTime+.3)}catch{}suena=null}},ruido=(n,o)=>{try{so?.pon?.(n,o)}catch{}};
 // cuánto abre la boca: la fuerza de la voz, o unas sílabas inventadas si no la hay
 const boca=(n,t,d)=>{if(t<0||t>d)return 0;const q=B[n];return q&&suena?q.E[Math.floor(t/.04)]||0:max(0,.45+.5*sin(t*15.7)+.35*sin(t*24.1+1))*ss(0,.12,t)*ss(d,d-.25,t)},dura=i=>max(B[FRASES[i][0]]?.b.duration||0,B[FRASES[i][0]]?0:FRASES[i][1]);
 // ---- el velo: llamas que suben y se cierran en negro; tapa el salto de la isla a la vasija ----
 const uv={k:{value:0},t:{value:0},tL:M.W?.tL||{value:null}},ve=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:uv,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 u;uniform sampler2D tL;uniform float k,t;void main(){float n=texture2D(tL,vec2(u.x*.55+.04*sin(t),u.y*.30-t*.42)).r*.6+texture2D(tL,vec2(u.x*1.4,u.y*.8-t*.8)).r*.4;float e=k*1.9-u.y*.62-n*.62;float a=smoothstep(0.,.34,e),f=smoothstep(-.10,.10,e)*(1.-smoothstep(.12,.55,e));vec3 c=mix(vec3(1.,.72,.30),vec3(.95,.20,.03),smoothstep(0.,.34,e))*f*1.15;gl_FragColor=vec4(pow(c,vec3(.80)),max(a,f*.75));}`}));
 ve.frustumCulled=false;ve.renderOrder=99;ve.layers.enable(CAPA);ve.visible=false;M.e.add(ve);const velo=k=>{uv.k.value=k;ve.visible=k>.001};
 // ---- la cámara en la isla ----
 const p=new V(),d=new V(),m=new V(),F=new V(),P0=new V(),Q0=new V(),pon=(x,y,z,mx,my,mz,f)=>{cam.up.copy(up);cam.position.set(x,max(y,alt(x,z)+.18),z);cam.lookAt(mx,my,mz);if(cam.fov!==f){cam.fov=f;cam.updateProjectionMatrix()}},vert=cam.aspect<1;
 const rostro=()=>{const c=viejo.cara();p.lerp(c.p,p.lengthSq()?.12:1);d.lerp(c.d,d.lengthSq()?.08:1)};
 /** desde el otro lado del fuego: k 0 → 1 acerca; b 0 → 1 baja de la cara a las llamas y se mete en ellas */
 const mira=(k,b)=>{rostro();F.set(H[0],alt(...H),H[1]);const ax=F.x-p.x,az=F.z-p.z,l=hypot(ax,az)||1,ux=ax/l,uz=az/l,D=lp(1.75,1.62,k)*(1-b*.16),la=1.06*(1-b*.85);const x=F.x+ux*D-uz*la,z=F.z+uz*D+ux*la,y=F.y+lp(lp(.98,.92,k),.66,b);m.set(p.x,p.y-.05,p.z).lerp(P0.set(F.x,F.y+.52,F.z),ss(0,1,b));pon(x,y,z,m.x,m.y,m.z,lp(lp(vert?23:17,vert?15:11.5,k),vert?34:27,ss(0,1,b)))};
 /** de cerca, cara a cara: para lo último que dice */
 const cerca=k=>{rostro();const a=atan2(H[0]-p.x,H[1]-p.z)+.20-.05*k,D=(vert?.98:.80)-.10*k;pon(p.x+sin(a)*D,p.y+.015,p.z+cos(a)*D,p.x,p.y-.030,p.z,vert?27:26)};
 // ---- la cuenta de los segundos ----
 let fase=null,t=0,i=1,tf=0,dicho=-1,habl=false,sal=0,fin=false,ulti=null;const pasa=f=>{fase=f;t=0},letra=(q,pa,D)=>{const L=FRASES[q].slice(2);let k=-1;L.forEach(([a],n)=>{if(pa>=a)k=n});const id=q*10+k;if(k>=0&&id!==dicho){dicho=id;const b=L[k+1]?.[0]??1;di(L[k][1],(b-L[k][0])*D*1000+(L[k+1]?0:450))}};
 const isla=()=>{va.ve(false);cam.layers.set(0)},barro=()=>{va.ve(true);cam.layers.set(CAPA);if(cam.fov!==38){cam.fov=38;cam.updateProjectionMatrix()}},
  acaba=()=>{if(fin)return;fin=true;calla();velo(0);isla();cam.fov=fov0;cam.updateProjectionMatrix();viejo.habla=0;viejo.mira=null;di('',0)};
 const C={vasija:va,get fase(){return fase+(fase==='vasija'?i:'')},
  /** la primera frase, si quien llama prefiere tenerla con su propia cámara */
  primera(){habl=true;ulti={i:0,t:0};voz('v1');dicho=-1},
  /** un cuadro; devuelve true cuando se acaba. Antes, en el mismo cuadro, viejo.pon(…) */
  paso(dt){if(fin)return true;uv.t.value+=dt;t+=dt;if(fase===null){if(habl)pasa('cara');else{pasa('sitio');ulti=null}}
   if(sal){sal+=dt;const k=ss(0,.35,sal);if(sal<.36)velo(max(uv.k.value,k));else{acaba();return true}}
   if(fase==='sitio'){const D=dura(0);if(!ulti){ulti={i:0};voz('v1')}letra(0,min(1,t/D),D);viejo.habla=boca('v1',t-.05,D);mira(ss(0,5,t)*.5,0);if(t>D+.7){viejo.habla=0;di('',0);pasa('cara');C.k0=.5}}
   else if(fase==='cara'){const k0=C.k0||0;viejo.habla=0;mira(lp(k0,1,ss(0,3.2,t)),ss(1.5,3.3,t));if(t>2.55){if(!C.ll){C.ll=1;ruido('llamarada',{vol:.8})}velo(ss(2.55,3.25,t))}if(t>3.3){barro();pasa('vasija');i=1;tf=-.25}}
   else if(fase==='vasija'){tf+=dt;if(tf>=0&&dicho<i*10){voz(FRASES[i][0]);dicho=i*10-1}
    const u8=i===7,Dv=dura(i),D=u8?Dv*DE_V8:Dv,pa=min(1,max(0,tf/Dv)),pe=min(1,max(0,tf/D));if(tf>=0&&!(u8&&pa>=DE_V8))letra(i,pa,Dv);
    if(i===3){if(pe>.52&&!C.go){C.go=1;ruido('mazazo',{vol:.55,tono:1.15});ruido('dolor',{vol:.35,tono:.8})}}if(i===1&&pe>.5&&!C.ab){C.ab=1;ruido('aliento',{vol:.5,tono:1.05})}
    const q=u8?0:ss(D+.15,D+GIRO,tf);va.pon(dt,cam,{e:i-1,ts:max(0,tf),p:u8?pe:pe,q,lejos:i===1?.55*(1-ss(-.25,1.9,tf)):0,luz:i===1?ss(-.3,1.2,tf):1});
    velo(i===1?1-ss(-.25,.75,tf):u8?ss(D-.75,D-.02,tf):0);
    if(u8){if(tf>=D-.02){isla();pasa('oye');C.b8=Dv}}else if(tf>=D+GIRO){i++;tf=0}}
   else if(fase==='oye'){const D=C.b8*(1-DE_V8),r=max(0,t-.12);velo(1-ss(.05,.8,t));viejo.mira=t<D+2.0?Q0.copy(cam.position):null;viejo.habla=boca('v8',C.b8*DE_V8+t,C.b8)*(r<D?1:0);cerca(ss(0,3.6,t));if(t>.05)letra(7,DE_V8+.01,C.b8);if(t>D+2.6){acaba();return true}}
   return fin},
  /** un toque: se cierra con llamas y termina en un tercio de segundo */
  salta(){if(!sal&&!fin){sal=1e-3;calla();di('',0)}},
  tira(){acaba();va.tira();ve.removeFromParent();ve.geometry.dispose();ve.material.dispose()}};
 return C}
