// El barco grande, jugado: junta las reglas (capitan-reglas.js) con el barco, las manos, las luces y las rocas (nave.js, capitan.js, flota.js, arrecife.js). Aquí no se decide nada: las reglas dicen qué pasa y esto lo enseña.
//   CAPITAN es la ficha del capítulo (capitulos.js). Acaba siempre igual: choque, negro, y se despierta en la orilla.
//   El mar ya lleva dentro que el barco avanza (AVANCE, 2 m/s): todo lo que las reglas dan en metros de verdad se dibuja restándole eso.
import * as T from 'three';import {ss,lp,cl} from './terreno.js';import {barco} from './barco.js';import {nave,OJOS} from './nave.js';import {remeros,zB,FILAS} from './boga4.js';import {piel} from './piel.js';import {cabeceo,AVANCE} from './cabeceo.js';import {flota,LUCES} from './flota.js';import {arrecife} from './arrecife.js';import {capitan as manosDe} from './capitan.js';import {capitan as reglas} from './capitan-reglas.js';import {sumaMar} from './ruidos-mar.js';
const {sin,cos,PI,min,max,abs,exp,atan2,hypot,floor,random}=Math,V=T.Vector3,GR=PI/180,az=(a,b)=>a+(b-a)*random(),ang=a=>atan2(sin(a),cos(a)),js=b=>JSON.parse(new TextDecoder().decode(b));
/** por dónde anda el que lleva la vara, de lado a lado, y dónde mira si nadie le mueve la vista */
export const CUERPO={medio:-.52,anda:.80,z:-16.6,gira:6.2,yaw:3.6,pit:-12,/* tumbada mira algo más abajo: si no, las manos se salen */pitA:-18.6};
// ---- el casco de siempre, pero que pese hacia donde apunta: su muelle mira el agua a lo largo de la nave ----
const orienta=c=>{const f=c.pesa;c.pesa=(M,F,dt,t)=>{const g=M.rumbo;if(!g)return f(M,F,dt,t);const x=M.deriva.x,z=M.deriva.z,a=cos(g),b=sin(g);return f({deriva:M.deriva,marEn:(X,Z)=>M.marEn(x+(X-x)*a+(Z-z)*b,z-(X-x)*b+(Z-z)*a)},F,dt,t)};return c};
export const sitio=c=>async X=>{const G=await remeros(X.lee),N=nave(G),M=await barco({calidad:c,nave:N,casco:orienta(cabeceo({reguero:false}))})(X);M.N=N;
 // las manos llevan las mismas luces que la madera: el farol dorado a la izquierda y la noche azul por encima y por detrás
 M.e.traverse(o=>{if(o.isHemisphereLight){M.hemi=o;o.color.set('#9aa6a2');o.groundColor.set('#8c7258')}else if(o.isDirectionalLight&&o.intensity>.3){o.color.set('#a8b8b8');o.position.set(-3.5,5,-5.5);o.intensity=.85}});M.fanales[0].l.color.set('#ffb478');M.fanales[0].g.children[2].visible=false;return M};
/** lo que se cuelga del sitio antes de jugar: brazos, luces, rocas y el barco que arde. Así sus dibujantes están hechos */
export async function piezas(M,lee){const P=await piel(M,lee),K=manosDe(P,M,M.N,js(await lee('remeros.json')).agarre),F=flota(M,{luces:[...LUCES,['fuego',30,400],['quieta',0,400]]}),R=arrecife(M);F.tapan.push(R);P.un.moj.value=.22;for(const b of K.brazos)b.a.o.material.normalScale.setScalar(.5);return{K,F,R,fu:llamas(M,F),ro:rotos(M)}}
// ---- el barco que se cruza ardiendo: el casco quemado y las lenguas de fuego, en dos dibujos ----
function llamas(M,F){const mB={value:new T.Matrix4()},k={value:0},va={value:new T.Vector2(0,-1)};/* va: altura del agua y segundos que lleva hundiéndose */
 // el casco es la silueta de la flota, pero de cerca: madera negra, brasas y la luz de su propio fuego
 const gC=new T.BufferGeometry(),G0=F.S.geometry;for(const n of['position','normal','aG','aM'])gC.setAttribute(n,G0.attributes[n]);gC.setIndex(G0.index);
 const casco=new T.Mesh(gC,M.pinta({mB,k},`uniform mat4 mB;attribute vec2 aG,aM;varying vec3 w,nn,lo;void main(){vec3 q=position,N=normal;if(aM.x>.5){float ba=(-.30+.42*fract(aM.y*7.3))*aG.x,an=.5*(fract(aM.y*3.1)-.5)*aG.x;q.xy=mat2(cos(ba),sin(ba),-sin(ba),cos(ba))*q.xy;q.xz=mat2(cos(an),sin(an),-sin(an),cos(an))*q.xz;q+=vec3(aG.x*3.9,.72,aG.y);}lo=q;vec4 W_=mB*vec4(q,1.);w=W_.xyz;nn=mat3(mB)*N;gl_Position=projectionMatrix*viewMatrix*W_;}`,
 `uniform float k;varying vec3 w,nn,lo;void main(){vec3 N=normalize(nn),Vv=normalize(cameraPosition-w);if(!gl_FrontFacing)N=-N;vec4 a=texture2D(tL,vec2(lo.z*.09,lo.y*.8+lo.x*.3)),b=texture2D(tL,lo.zy*vec2(.31,.55)+a.zw*.1);
  vec3 c=mix(vec3(.020,.015,.012),vec3(.075,.050,.034),a.r)*(.55+.45*smoothstep(.0,.10,abs(fract(lo.y*3.6)-.5)))*luz(w,N,.8)*2.4,f=vec3(0.);
  for(int i=0;i<5;i++){vec3 d=vec3(0.,2.7,-13.+6.5*float(i))-lo;float q=dot(d,d);f+=vec3(1.,.36,.085)*(.24+.76*max(0.,dot(normalize(nn),normalize(d))))*3.4/(3.+q)*(.85+.15*sin(t*(7.+float(i)*1.9)+float(i)));}
  c+=f*k*(.10+.22*a.g);/* brasas: por la borda y por la verga, que respiran */vec4 g_=texture2D(tL,lo.zy*vec2(.83,1.45)+b.gb*.12);float br=(1.-smoothstep(.0,.035,abs(g_.r-.5)))*smoothstep(.40,.62,b.r+.06*sin(t*1.7+lo.z))*smoothstep(-.7,1.3,lo.y);c+=vec3(1.1,.20,.02)*br*k*.75;gl_FragColor=vec4(aire(c,w),1.);`,{side:2}));
 casco.frustumCulled=false;casco.visible=false;M.e.add(casco);
 const L=[[0,2.4,0,17,0],[0,5,1.5,10,0]];let sd=11;const r_=()=>(sd=sd*16807%2147483647)/2147483647;for(let i=0;i<30;i++){const u=(i+.5)/30;L.push([(r_()-.5)*4.4,.7+.5*r_(),-16.5+33*u,1.5+2.6*r_()**1.6+1.1*sin(u*PI),1+i*.137])}for(const q of[[0,4.6,1.8,2.7,5.2],[.1,7.0,1.7,2.2,5.6],[-2.6,7.35,1.35,1.5,6.1],[2.9,7.3,2.1,1.7,6.5],[-4.7,7.1,1.05,1.0,7.3],[0,9.8,1.6,1.5,6.9]])L.push(q);for(let i=0;i<9;i++)L.push([(r_()-.5)*7,r_(),(r_()-.5)*9,3.2+2.6*r_(),-1-i*.173]);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);g.setAttribute('aP',new T.InstancedBufferAttribute(new Float32Array(L.flatMap(l=>l.slice(0,4))),4));g.setAttribute('aS',new T.InstancedBufferAttribute(new Float32Array(L.map(l=>l[4])),1));
 const o=new T.InstancedMesh(g,M.pinta({mB,k,va},`uniform mat4 mB;uniform float k;uniform vec2 va;attribute vec4 aP;attribute float aS;varying vec2 u;varying float s_,al;void main(){u=position.xy;s_=aS;if(aS<0.){float v=va.y-aP.y*1.5-.5,h=clamp(v/3.2,0.,1.);al=smoothstep(0.,.18,h)*(1.-h)*(1.-h);vec4 c=viewMatrix*vec4(mB[3].x+aP.x*(1.+h),va.x+.4+h*(3.5+4.*aP.y),mB[3].z+aP.z*(1.+h),1.);c.xy+=u*aP.w*(.45+.9*h);gl_Position=va.y<0.||h<=0.||h>=1.?vec4(0.,0.,2.,0.):projectionMatrix*c;return;}vec4 q=mB*vec4(aP.xyz,1.);al=q.y;float s=aP.w*(aS<.5?1.:(.35+.65*k)*(.86+.14*sin(t*(2.1+fract(aS*5.)*2.)+aS*9.)));vec4 c=viewMatrix*q;if(aS<.5){c.xy+=u*s;c.xyz*=.45;/* el resplandor, por delante: así no lo corta el agua */}else c.xy+=vec2(u.x*s*.66,(u.y+.80)*s);gl_Position=k<.01?vec4(0.,0.,2.,0.):projectionMatrix*c;}`,
 `uniform float k;varying vec2 u;varying float s_,al;void main(){float r=length(u);vec3 o_=vec3(1.,.33,.07)*pow(max(0.,1.-r),2.6)*.34*k*(.93+.07*sin(t*9.));
  float y=(u.y+1.)*.5;vec4 n=texture2D(tL,vec2(u.x*.17+s_*.61,y*.24-t*(.50+.12*fract(s_*3.7))+s_)),m=texture2D(tL,vec2(u.x*.5-s_*.3,y*.62-t*1.05+s_*.7));float x=u.x-.30*y*y+(n.r-.47)*1.7*y+(m.g-.47)*.9*y;
  float w_=.74*pow(max(0.,1.-y),.85)*smoothstep(-.05,.10,y)*(.45+1.1*n.g),ll=smoothstep(w_,w_*.25,abs(x))*smoothstep(1.,.55,y+(m.r-.42)*.8)*smoothstep(.0,.16,y);vec3 c=mix(vec3(.62,.085,.006),vec3(1.75,.66,.12),smoothstep(.25,1.,ll*(1.2-y)));float hu=max(0.,1.-r)*(.35+1.3*texture2D(tL,u*.21+vec2(s_*3.1,t*.05)).r*texture2D(tL,u*.5-vec2(s_,t*.09)).g*2.);gl_FragColor=vec4(s_<0.?mix(vec3(.10,.13,.15),vec3(.75,.27,.07),k*.8)*hu*al*.85:s_<.5?o_:c*ll*k*.62*smoothstep(-.6,.5,al),1.);`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),1);
 o.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(16),16);o.count=L.length;o.frustumCulled=false;o.renderOrder=7;M.e.add(o);return{o,casco,mB:mB.value,k,va:va.value}}
// ---- los remos que se parten y los bancos que se quedan vacíos ----
/** en qué orden se parten: primero los que se ven desde la popa */
const ORDEN=[6,8,5,9,7,4,10,11,3,12,13,2,14,15,16,17,18,19,1,20,21,22,23,0,24],LLEVA=[2,3,4,5]/* las filas que se lleva el golpe, si no tapas */;
function rotos(M){const m=n=>M.N.gente.mallas.find(o=>o.name===n),re=m('remos'),A=re.geometry.attributes.aR,ag=M.N.gente.agua?.geometry.attributes.aS,g=re.geometry.clone(),p=g.attributes.position;/* el trozo que queda en las manos: astillado a dos palmos del tolete */for(let i=0;i<p.count;i++)if(p.getX(i)>.62)p.setX(i,.62+.22*abs(sin(i*2.7)));
 const B=new T.InstancedBufferAttribute(A.array.slice(),4);for(let i=0;i<B.count;i++)B.setY(i,-999);g.setAttribute('aR',B);const o=new T.InstancedMesh(g,re.material,1);o.instanceMatrix=re.instanceMatrix;o.count=re.count;o.frustumCulled=false;o.name='trozos';re.parent.add(o);
 const fuera=new Set(),van={izq:0,dcha:0},i_=(f,s)=>f*2+(s<0?1:0),NG=ag?ag.count/re.count:0;return{
  parte(lado,n){const s=lado==='izq'?1:-1,L=[];for(;n>0&&van[lado]<FILAS;n--){const f=ORDEN[van[lado]++],i=i_(f,s);if(fuera.has(i)){n++;continue}fuera.add(i);B.setY(i,A.getY(i));A.setY(i,-999);L.push(zB(f))}A.needsUpdate=B.needsUpdate=true;return L},
  barre(){for(const f of LLEVA){for(const s of[1,-1]){const i=i_(f,s);fuera.add(i);A.setY(i,-999);B.setY(i,-999)}for(const n of['cerca','media','lejos','bulto']){const a=m(n)?.geometry.attributes.aR;if(a)for(let i=0;i<a.count;i++)if(abs(a.getY(i)-zB(f))<.2){a.setY(i,-999);a.needsUpdate=true}}}A.needsUpdate=B.needsUpdate=true},
  /** un remo que no está no levanta espuma */calla(){if(ag&&fuera.size){for(const i of fuera)for(let k=0;k<NG;k++)ag.setY(i*NG+k,0);ag.needsUpdate=true}}}}
// ---- los sonidos que no se calculan: remos y gritos sin palabras (CREDITOS-SONIDOS.md) ----
const SON={palada1:[-15,9,.3,0,.03,4],palada2:[-15,9,.3,0,.03,4],grito1:[-3,60,.25,0,.03,8],grito2:[-3,60,.25,0,.05,8],grito3:[-3,60,.25,0,.05,8],gente:[-6,9,.4,0,.04,7]};
async function sonidos(so,lee){if(!so?.suma||!so.ctx||so.capV)return;so.capV=1;await Promise.all(Object.keys(SON).map(async n=>{try{const a=await so.ctx.decodeAudioData((await lee('cap_'+n+'.mp3')).slice(0));so.suma({['cap_'+n]:{m:[a.getChannelData(0).slice()],n:SON[n]}},a.sampleRate)}catch(x){console.warn('sonido',n,x)}}))}
export async function juega(ctx){const{M,lee,so=null,di=()=>{},vibra=()=>{}}=ctx,C=M.cam,W=M.W,N=M.N,Q=M.previo?.capitan||await piezas(M,lee),{K,F,R,fu,ro}=Q,S=reglas({azar:ctx.azar||random}),mar=sumaMar(so);if(M.previo)M.previo.capitan=null;await sonidos(so,lee);M.usa?.();M.suave=ctx.suave||(()=>false);
 const son=(n,o)=>so?.pon(n,o),cola=[],en=(s,f)=>cola.push([S.t+s,f]),T_=(a,b)=>ctx.T?ctx.T(a,b):a;
 // un velo propio: el agua en los ojos y el negro del final
 const velo=document.createElement('div');velo.setAttribute('aria-hidden','true');Object.assign(velo.style,{position:'fixed',inset:'0',pointerEvents:'none',zIndex:3,opacity:0,background:'#0a1a20'});document.body.append(velo);let vo=0;const tapa=(o,c)=>{if(c)velo.style.background=c;if(abs(o-vo)>.008||!o&&vo){vo=o;velo.style.opacity=o.toFixed(3)}};
 // ---- de las reglas al dibujo ----
 const p1=new V,p2=new V,e=new T.Euler(0,0,0,'YXZ'),qa=new T.Quaternion,m4=new T.Matrix4,es=new V(1,1,1),av=()=>AVANCE*S.t,/** adelante y a la derecha de donde está el barco, con un rumbo */des=(g,f,r,o=p1)=>o.set(M.deriva.x+sin(g)*f-cos(g)*r,0,M.deriva.z+cos(g)*f+sin(g)*r);
 const est={bx:CUERPO.medio,cx:CUERPO.medio,vc:0,ladoA:0,reac:0,le:[9,9],ul:0,/* última mano que se soltó */xs:CUERPO.medio,ly:0,lp:0,toca:9,va:0,cab:null,cal:0,golpe:0,moja:0,inc:[0,0],fr:0,pa:0,vu:0,sus:0,susY:0,ola:null,cr:null,far:0,man:9,quieta:null,ay:'',tAy:-9,mira:null};let fin=null,ultP=0,ev=[],tR=0;const cam={yaw:0,pit:0};
 M.deriva.set(0,0,0);M.rumbo=0;F.reinicia();F.apaga('quieta',{hundido:true,hueco:0});F.apaga('fuego',{hundido:true,hueco:0});R.suelta();R.quita();N.aparte();N.tapa(false);N.cana(est.cx);M.reloj?.(0);M.peso.rocio?.limpia?.();N.gente.limpia?.();
 for(const l of S.luces){const q=F.luz(l.n);if(q){q.x=l.x;q.z=l.z}}
 // el trueno llega después que la luz
 const rayo=(g,lejos,f=.9,linea=true)=>{M.rayo({rumbo:g,lejos,f,linea});const u=cl((lejos-120)/420),q=M.flD||W.flD.value;en(.35+lejos/340,()=>son('trueno',{x:C.position.x+q.x*60,y:30,z:C.position.z+q.z*60,vol:lp(1.1,.55,u),tono:lp(1.05,.8,u)}))};
 const hacia=(x,z)=>atan2(x-C.position.x,z-C.position.z),luzEn=n=>{const l=F.luz(n);return l?{x:l.x,y:3,z:l.z}:{}},grito=n=>{const p=luzEn(n);son('cap_grito'+(1+floor(random()*3)),{...p,vol:.46,tono:az(.9,1.05)})};
 /** dónde se dibujan las rocas: las reglas miden desde el centro del casco; el casco tiene veintiún metros por delante */
 const roca=()=>{const r=S.rocas,t=S.t;let x=r.x,z=r.z-av();if(S.fase==='rocas'){const g=S.rumbo,dx=x-M.deriva.x,dz=z-M.deriva.z,f=dx*sin(g)+dz*cos(g),d=-dx*cos(g)+dz*sin(g),f0=est.fr0??=S.rumbo;des(g,14+f*1.9,min(-9.5,d*1.25-6),p2);x=p2.x;z=p2.z;R.gira=f0+1.15}else if(t>=60){const q=est.quieta||{x:0,z:1};x+=q.x*11.5;z+=q.z*11.5;R.gira=.35}else R.gira=.2+.5*sin(t*.5);return[x,z]};
 // ---- lo que pasa ----
 const HAZ={
  saluda(){F.tapa('dcha1',.35);en(.75,()=>F.destapa('dcha1',.3))},
  contesta(){en(.9,()=>F.tapa('dcha1',.25));en(1.35,()=>F.destapa('dcha1',.25))},
  aviso_ola(){est.ola={t0:S.t,de:S.ola.de,alto:6.6,d:S.ola.d,v:12};son('cap_gente',{x:M.deriva.x,y:1,z:M.deriva.z+3,vol:.6});en(max(0,10.3-S.t),()=>rayo(est.ola.de+.16,420,.85,false));est.mira={g:()=>est.ola?.de??0,hasta:13,k:.5}},
  ola(e){M.peso.clava(e.bien?1.15:1.4);son('golpemar',{x:M.deriva.x,y:1,z:M.deriva.z+14,vol:e.bien?1.1:1.5});son('cruje',{x:0,y:-1,z:M.deriva.z,vol:1.2,tono:.8});est.golpe=e.bien?.45:.8;vibra(e.bien?[40]:[70,30,90]);if(!e.bien){M.peso.empuja(e.grados>0?.16:-.16);M.peso.embiste(1,-11.5,4.5);est.moja=.5;son('cap_gente',{x:M.deriva.x,y:1,z:M.deriva.z,vol:1})}},
  rayo(e){R.trae();if(S.fase!=='luz')R.suelta();const[x,z]=roca();R.pon(x,z);rayo(hacia(x,z)+az(.05,.11)*(random()<.5?-1:1),260,1,true);tR=S.t;est.mira={g:()=>hacia(R.x,R.z),hasta:S.t+2.2,k:.75}},
  apaga(e){const h=S.luces.find(l=>l.n===e.luz)?.est==='hundida';grito(e.luz);if(h){F.arrastra(e.luz,0);const t0=S.t;est.cae={n:e.luz,t0}}en(h?.55:.34,()=>F.apaga(e.luz,{hundido:h}));est.sus=max(est.sus,.5)},
  tapa_luz(e){F.tapa(e.luz,.8)},
  cruza(){est.cr={g:S.rumbo,x:M.deriva.x,z:M.deriva.z,s:0,ce:0};Object.assign(F.luz('fuego'),{viva:1,k:1.6,arr:0});son('cap_gente',{x:M.deriva.x-30,y:2,z:M.deriva.z+50,vol:1,tono:.92});est.mira={g:()=>hacia(F.luz('fuego').x,F.luz('fuego').z),hasta:46,k:.5}},
  parte(e){const L=ro.parte(e.lado,e.cuantos),s=e.lado==='izq'?1:-1;if(!e.cuantos)return;const n=min(3,Math.ceil(e.cuantos/3));for(let i=0;i<n;i++)en(i*.16,()=>{const z=L[i*2]??0;N.punto&&p1.copy(N.punto(s*4.6,.6,z));son('parte',{x:p1.x,y:1,z:p1.z,vol:.75-.12*i,tono:az(1.05,1.35)});M.peso.rocio?.salta?.(p1.clone(),[s*2.2,3.2,-2],.7,1.6)});est.golpe=max(est.golpe,.55);vibra([50,30,60]);est.sus=1;son('cap_gente',{x:M.deriva.x+s*3,y:1,z:M.deriva.z-4,vol:.9})},
  traga(){est.cr.cae=S.t;son('traga',{...luzEn('fuego'),vol:1.5,tono:.8});grito('fuego')},
  mira(){est.pa=1;est.mira=null},
  viene(){est.ola={t0:S.t,de:S.ola.de,alto:2,crece:.9,d:S.ola.d,v:9};mar?.sordo?.(.9,1.6);en(1.7,()=>rayo(S.rumbo+.2,430,.7,false));est.mira={g:()=>est.ola?.de??0,hasta:59,k:.4}},
  pasa_debajo(){est.pasa=S.t;son('cruje',{x:M.deriva.x,y:-2,z:M.deriva.z-8,vol:1.6,tono:.62});en(.5,()=>son('cruje',{x:M.deriva.x,y:-2,z:M.deriva.z-13,vol:1.4,tono:.7}));en(1.1,()=>son('cruje',{x:M.deriva.x+1,y:-2,z:M.deriva.z-17,vol:1.1,tono:.8}));vibra([30,40,120]);est.sus=.9;en(2.2,()=>{est.pa=0})},
  golpe(){M.peso.clava(1.4);M.peso.embiste(1.2,-12,2);son('golpemar',{x:M.deriva.x,y:1,z:M.deriva.z+4,vol:1.9,tono:.8});son('parte',{x:M.deriva.x,y:1,z:M.deriva.z-4,vol:1.4});son('cap_gente',{x:M.deriva.x,y:1,z:M.deriva.z-6,vol:1.4});est.golpe=1.3;est.moja=1;vibra([120,40,160]);en(.12,()=>ro.barre());en(1.6,()=>{est.pa=0})},
  luz_quieta(){const l=F.luz('quieta');l.viva=1;l.k=0;est.q0=S.t;est.mira={g:()=>hacia(F.luz('quieta').x,F.luz('quieta').z),hasta:70,k:.8}},
  choca(){tapa(1,'#000');son('cae_palo',{x:M.deriva.x,y:1,z:M.deriva.z+10,vol:1.6});son('parte',{x:M.deriva.x,y:1,z:M.deriva.z+8,vol:1.6,tono:.8});son('golpemar',{x:M.deriva.x,y:1,z:M.deriva.z,vol:1.6,tono:.75});for(const k in mar||{})mar[k]?.(k==='sordo'?.7:0,.25);vibra([200,40,260]);di('',0)},
  fin(){fin='orilla';for(const k in mar||{})mar[k]?.(0,1.2);ctx.va?.(ctx.sigue)}};
 // ---- la ola suelta: viene de donde dicen las reglas, pasa por debajo y se va ----
 const laOla=()=>{const o=est.ola,g=W.oG.value;if(!o)return;const u=S.t-o.t0,d=o.d-o.v*u;let a=o.crece?o.alto+o.crece*u:o.alto;/* si no te ve, pasa por debajo sin levantarse */if(o.crece)a*=lp(.42,1,S.farol);a*=ss(0,1.6,u)*ss(-46,-22,d);W.dG.value.set(-sin(o.de),-cos(o.de));g.set((M.deriva.x*W.dG.value.x+M.deriva.z*W.dG.value.y)-d-2,a,o.crece?9:12);if(d<-46){est.ola=null;g.y=0}};
 // ---- el barco que arde ----
 const D_=[[34,46,78],[36,25,58],[37.4,8,43],[38.3,0,32],[39,0,20],[41,0,8],[43,0,7],[46,0,3]],elFuego=dt=>{const c=est.cr,l=F.luz('fuego');if(!c)return;const t=S.t,m=(M.deriva.z-c.z)*sin(c.g)-(M.deriva.x-c.x)*cos(c.g),libre=abs(m);/* a qué lado queda: se decide cuando aún va por delante */if(t<38.2)c.s+=((m>0?-1:1)-c.s)*(1-exp(-dt/.30));else c.s+=((c.s<0?-1:1)-c.s)*(1-exp(-dt/.12));
  let i=0;while(i<D_.length-2&&t>D_[i+1][0])i++;const u=cl((t-D_[i][0])/(D_[i+1][0]-D_[i][0])),r0=lp(D_[i][1],D_[i+1][1],u),f=lp(D_[i][2],D_[i+1][2],u),cl_=lp(9.2,11,ss(.6,2.6,libre))+4.5*ss(39.5,43,t),r=r0+c.s*cl_*ss(36.4,38.4,t),v=c.cae?t-c.cae:0,ba=ss(.5,3.3,v);des(c.g,f,r);
  const g=c.g+PI/2+1.25*ss(37.2,39.4,t),ex=sin(g)*14,ez=cos(g)*14,y0=M.marEn(p1.x,p1.z),yp=M.marEn(p1.x+ex,p1.z+ez),yq=M.marEn(p1.x-ex,p1.z-ez),y=(y0*2+yp+yq)/4,ca=-Math.atan((yp-yq)/28);/* cabecea con la ola, como el tuyo */c.y=c.y===undefined?y:c.y+(y-c.y)*(1-exp(-dt*3));c.ca=c.ca===undefined?ca:c.ca+(ca-c.ca)*(1-exp(-dt*2.6));e.set(c.ca+.03*sin(t*.9)+.5*ss(.2,1.8,v)+.25*ba,g,.07*sin(t*.7)-.75*ss(.7,2.4,v));qa.setFromEuler(e);p2.set(p1.x,c.y-.2-1.2*ss(.3,1.2,v)-19*ba*ba,p1.z);m4.compose(p2,qa,es);c.f=(v?1-ss(1.5,2.9,v):1)*ss(0,1.2,t-34+.4);fu.mB.copy(m4);fu.k.value=c.f;l.x=p1.x;l.z=p1.z;l.k=1.7*c.f;c.m=m4.clone();c.p=p2.clone();if(v>3.35&&!c.ido){c.ido=1;F.apaga('fuego',{hundido:true,hueco:16})}if(!S.ardiendo&&v>4.8)est.cr=null;fu.va.set(y,v||-1);if(v>.4&&v<3.3&&(c.sal=(c.sal||0)+dt)>.07){c.sal=0;const a_=random()*6.2832,q_=2+3*random();p1.set(p2.x+cos(a_)*q_,y+.2,p2.z+sin(a_)*q_);M.peso.rocio?.salta?.(p1,[cos(a_)*1.5,3+3.5*random(),sin(a_)*1.5],1.5,3)}};
 // ---- un cuadro ----
 const pasa=dt=>{const t=S.t,x=S.x,F_=M.fanales[0];
  M.rumbo=ang(S.rumbo);M.deriva.set(S.sitio.x,0,S.sitio.z-av());for(const l of S.luces){const q=F.luz(l.n);if(!q.hundido){q.x=l.x;q.z=l.z-av()}}
  if(est.cae){const u=(t-est.cae.t0)/.8;F.arrastra(est.cae.n,u);if(u>1.6)est.cae=null}
  // la vara: pesa, el mar tira de ella y el cuerpo la sigue de un lado a otro de la popa
  const lado=M.peso.lado,dL=dt>0?(lado-est.ladoA)/dt:0,base=CUERPO.medio-CUERPO.anda*x;est.ladoA=lado;est.reac+=(lado-est.reac)*(1-exp(-dt/.32));if(dt>0){const ti=lado*.48+cl(dL,-1,1)*.22-(M.peso.cl&&M.peso.cl.t<.65?.18*sin(M.peso.cl.t/.65*PI):0)+est.golpe*.2*sin(t*17),k=max(1,Math.ceil(dt/.02)),h=dt/k;for(let i=0;i<k;i++){est.vc+=(26*(base-est.reac*.45-est.cx)-8.4*est.vc+ti*9)*h;est.cx=cl(est.cx+est.vc*h,-1.46,1.46)}}
  N.cana(est.cx);est.bx=base+(est.cx-base)*.28;N.rema(S.palada+.42);
  // al andar, las manos se sueltan de una en una y vuelven a cerrar; para tapar el farol, la izquierda se va a él
  if(abs(est.bx-est.xs)>.27){est.ul^=1;est.le[est.ul]=0;est.xs=est.bx}for(let i=0;i<2;i++){est.le[i]+=dt;K.aj.le[i]=est.le[i]<.5?sin(est.le[i]/.5*PI)*.8:0}est.man+=dt;K.aj.mu[0]=0;if(est.man<.75){const u=sin(est.man/.75*PI)**.8;K.aj.le[0]=max(K.aj.le[0],u);K.aj.mu[0]=.40*u}
  // el que tienes delante, a la derecha del pasillo, deja de remar y te mira
  est.vu+=(est.pa-est.vu)*(1-exp(-dt*(est.pa?3.2:2)));est.fr=est.vu<.02?S.palada+.42:est.fr+dt*.4*(1-est.vu);N.aparte(est.vu<.02?0:-1,est.fr,-.9*est.vu);est.sus=max(0,est.sus-dt*.16);N.susto(max(est.sus,.06+.10*ss(18,50,t)),.5*max(0,est.sus-.5));
  K.aj.pu=cl(max(est.golpe*1.3,.5*S.fuerza+.5*abs(x)));K.aj.bx=est.bx;K.aj.rol=lado;K.aj.carga=cl((est.cx-est.bx)*5+.4*x,-1,1);
  N.tapa(S.tapa);laOla();const L=M.mueve(dt);for(const q of L)if(q.t==='golpe'){son('golpemar',{x:M.deriva.x,y:0,z:M.deriva.z+16,vol:.7*q.f});son('cruje',{x:0,y:-1,z:M.deriva.z,vol:.6,tono:.85});est.golpe=max(est.golpe,.22*q.f)}
  const k=dt>0?1-exp(-dt/.3):0;est.inc[0]+=(M.F.px*.6-est.inc[0])*k;est.inc[1]+=(M.F.rz*.6-est.inc[1])*k;N.inclina(est.inc[0],est.inc[1]);M.hemi.intensity=(.95+.30*S.farol)+1.1*W.fl.value;F_.l.intensity*=1.7;
  // pasa por debajo: medio metro arriba, despacio, y abajo
  if(est.pasa!==undefined){const u=t-est.pasa;M.hun=.62*ss(0,.9,u)*(1-ss(1.3,2.6,u));M.cab=-.045*sin(cl(u/2.4)*PI*2);M.esc=.05*sin(cl(u/2.6)*PI*3);if(u>2.8){est.pasa=undefined;M.hun=M.cab=M.esc=0}}
  K.mueve(dt,{esfuerzo:cl(.22+.4*abs(x)+.35*S.fuerza+est.golpe*.5)});
  // las rocas
  if(S.rocas.on){const[a,b]=roca();if(R.oculta)R.trae();R.hondo=0;R.pon(a,b);est.ho=0}else if(!R.oculta){est.ho=(est.ho||0)+dt/.8;R.hunde(min(1,est.ho));if(est.ho>=1)R.quita()}
  elFuego(dt);
  if(est.quieta===null&&t>=60){const dx=S.rocas.x-S.sitio.x,dz=S.rocas.z-S.sitio.z,h=hypot(dx,dz)||1;est.quieta={x:dx/h,z:dz/h}}
  if(est.q0!==undefined){const l=F.luz('quieta'),q=est.quieta;l.x=S.rocas.x+q.x*11.5;l.z=S.rocas.z-av()+q.z*11.5;l.k=.95*ss(0,2.2,t-est.q0)}
  R.mueve(dt)};
 const mira=dt=>{const t=S.t,VE=C.aspect<1,x=S.x;est.toca+=dt;
  // sin tocar la vista, los ojos se van solos a lo que importa; en cuanto la tocas, mandas tú
  let ob=0,op=0;const q=est.mira;if(q&&t>q.hasta)est.mira=null;if(q&&est.toca>1.6){ob=cl(ang(S.rumbo-q.g()),-.9,.9)*q.k;op=.05*q.k}if(est.toca>(q?1.6:3.2)){const v=1-exp(-dt*(q?1.7:.9));est.ly+=(ob-est.ly)*v;est.lp+=(-op-est.lp)*v}
  const g=est.golpe*est.golpe*.035,Y=(CUERPO.yaw+CUERPO.gira*x)*GR+est.ly,Pi=(VE?CUERPO.pit:CUERPO.pitA)*GR-est.lp+.003*sin(t*1.8+.6),S_=M.peso,k=1-exp(-max(0,dt)/.25);if(!est.cab)est.cab=[S_.proa,S_.lado];est.cab[0]+=(S_.proa-est.cab[0])*k;est.cab[1]+=(S_.lado-est.cab[1])*k;
  C.position.set(est.bx+.004*sin(t*.9),OJOS[1]+.006*sin(t*1.8)-.02*sin(cl(est.le[est.ul]/.5)*PI),CUERPO.z-N.re).applyMatrix4(M.nave.matrixWorld);C.position.x+=g*sin(t*41);C.position.y+=g*sin(t*53+1);
  const cy=cos(est.ly),sy=sin(est.ly);e.set(Pi+(.42*cy)*est.cab[0]+g*.5*sin(t*37),PI+M.rumbo-Y,-.20*est.cab[1]*cy+.3*est.cab[0]*sy+g*.6*sin(t*29+2));C.quaternion.setFromEuler(e);C.updateMatrixWorld();cam.yaw=M.rumbo-Y;cam.pit=-Pi;
  F.mueve(dt);
  // lo que la flota no sabe dibujar: el barco atravesado y la luz quieta en lo alto
  {const c=est.cr,l=F.luz('fuego'),P=F.Q.geometry.attributes.aP;fu.casco.visible=!!(c&&c.m&&!c.ido);if(fu.casco.visible){F.S.setMatrixAt(l.i,m4.makeScale(0,0,0));F.S.instanceMatrix.needsUpdate=true;P.setXYZ(l.i,c.p.x,-60,c.p.z);W.fg.value[1].set(c.p.x,max(2.5,c.p.y+3.5),c.p.z,26*c.f*(.88+.08*sin(t*11)+.06*sin(t*17)))}else if(!c)W.fg.value[1].w=0;if(!est.cr)fu.k.value=0;if(est.q0!==undefined){const q=F.luz('quieta');P.setXYZ(q.i,q.x,8.6,q.z)}P.needsUpdate=true}ro.calla();
  est.golpe=max(0,est.golpe-dt*1.1);est.moja=max(0,est.moja-dt*.8);if(S.t<70)tapa(.92*ss(.25,.95,est.moja))};
 const oye=dt=>{const f=.30+.70*S.farol,b=ss(0,2,S.t),q=floor(S.palada+.42);if(q!==ultP){ultP=q;if(S.t<70)son('cap_palada'+(1+(q&1)),{x:M.deriva.x,y:0,z:M.deriva.z-6,vol:(.55+.45*S.fuerza)*(.55+.45*S.farol),tono:lp(.96,1.12,S.fuerza)})}
  if(mar&&S.t<70){mar.temporal?.(.75*b*f,.5);mar.lluvia?.(.35*b*f,.5);mar.jarcia?.(.45*b*f,.5);mar.cuaderna?.(b*(S.farol<.5?1:.7),.5);if(S.fase!=='viene')mar.sordo?.(S.fase==='silencio'?.25:0,1.2)}so?.oyente?.(C.position.x,C.position.y,C.position.z,cam.yaw);so?.ambiente?.({mar:0,viento:.35*f,nube:.2,fuego:0,dia:0,alba:0,tension:S.fase==='viene'?.7:S.t>18?.3:.1})};
 const p=(k,...a)=>ctx.pista?.('c_'+k,...a),pistas=m=>{const t=S.t;if(t>1.1&&t<8&&p('timon',T_('Pulgar izquierdo: a los lados, el timón. Adelante, que remen.','A y D, el timón. W, que remen.'),undefined,()=>S.t<8,()=>est.usa>1.1))return;if(t>4.6&&t<8&&p('farol',T_('Toca a la derecha: tapa el farol.','Clic o E: tapa el farol.'),undefined,()=>S.t<8,()=>est.tapo))return;
  if(S.ayuda&&(S.ayuda!==est.ay||t-est.tAy>6)){est.ay=S.ayuda;est.tAy=t;di({anda:T_('A un lado con el pulgar.','A o D: a un lado.'),rema:T_('Adelante: que remen.','W: que remen.'),tapa:T_('Toca a la derecha: tapa el farol.','Clic o E: tapa el farol.')}[S.ayuda],2400)}};
 const tocaF=()=>{if(fin||S.t>=70)return false;est.far=1;est.tapo=1;est.man=0;son('cruje',{x:C.position.x+1,y:C.position.y,z:C.position.z+1,vol:.25,tono:1.9});return true};
 const A={S,M,K,F,R,est,cam,get t(){return S.t},get fase(){return S.fase},get fin(){return fin},foco:()=>C.position,
  paso(dt,m={}){ev=[];if(fin)return ev;dt=min(dt,.05);for(let i=0;i<cola.length;i++)if(S.t>=cola[i][0])cola.splice(i--,1)[0][1]();
   const q=m.mueve?m.q??1:0;let tm=m.mueve?cl(m.x*q*1.35,-1,1):0;const re=m.mueve?ss(.25,.6,m.z*q):0;est.usa=(est.usa||0)+(m.mueve?dt:0);
   // el que lleva la vara no deja que el barco se vuelva del todo: suelta, el rumbo regresa con los demás
   if(!tm&&abs(ang(S.rumbo))>.35&&['calma','aprende','solas'].includes(S.fase))tm=cl(ang(S.rumbo)*.8,-.4,.4);
   const L=S.paso(dt,{timon:tm,rema:re,farol:!!est.far});est.far=0;for(const x of L){HAZ[x.t]?.(x);ev.push(x)}if(fin)return ev;if(S.t<70)pasa(dt);if(S.t<70)mira(dt);oye(dt);pistas(m);return ev},
  toque(){return tocaF()},doble(){return tocaF()},abajo(){},arriba(){},agacha(){},
  gira(dx,dy){if(S.t>=70)return;est.toca=0;est.ly=cl(est.ly+dx,-1.5,1.5);est.lp=cl(est.lp+dy,-.6,.75)},
  mide(){C.fov=C.aspect<1?70:56;C.near=.08;C.updateProjectionMatrix()},
  estado:()=>({fase:S.fase,t:+S.t.toFixed(2),x:+S.x.toFixed(2),rumbo:+(S.rumbo/GR).toFixed(0),remos:{...S.remos},filas:S.filas,tapa:S.tapa,fin}),
  tira(){velo.remove();for(const k in mar||{})mar[k]?.(0,.3);cola.length=0;W.oG.value.y=0;W.fg.value[1].w=0;M.hun=M.cab=M.esc=0}};
 A.mide();pasa(0);mira(0);return A}
export const CAPITAN={nombre:'El barco grande',grupo:'historia',foto:{v:'50 45 49.5 38 clara clara #1a2a37 #2e2b29 #2f1f16',a:'52 40 50 23 clara clara #2c3b44 #151d23 #34231a'},tapa:'mar',linea:'325 a. C. Una nave de Nearco, camino de Persia.',exige:1/30,ayuda:['Izquierdo: a los lados, el timón; adelante, que remen. Derecho: arrastra, mirar · toca, tapar o destapar el farol.','A y D, el timón · W, que remen · ratón, mirar · clic o E, tapar o destapar el farol.'],donde:()=>'barco grande',sitio,atrezo:[async(M,cede,lee)=>{M.previo={...M.previo,capitan:await piezas(M,lee)};return[]}],luego:()=>'orilla',crea:juega};
