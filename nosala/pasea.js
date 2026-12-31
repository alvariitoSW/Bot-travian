// Un soldado que anda por un sitio tranquilo, sin peleas: cuerpo, capa, viento, cámara detrás y sonido. Lo usan la tarde y el alba.
import {alt,cl,ss,lp} from './terreno.js';import {caminante,camara,VISTA} from './andar.js';import {bancoDe,ang} from './mov.js';import {pasos} from './pasos.js';import {toma} from './coger.js';import {armario,LLEVA} from './ropa.js';import {forros} from './objetos.js';import {Sprite,SpriteMaterial,CanvasTexture,AdditiveBlending} from 'three';
const {hypot,sin,cos,atan2,PI,abs,exp,max}=Math,GES=['coge','tira','tiraanda','cogealto','pasa','cae','levanta','sienta','alza',/* [sendas] */'cae2','daño'];
/** el oído en la cámara, y el fondo: mar según lo cerca que esté, viento según la racha */
export const ambienta=(M,so,vi=.2,{mar,...x}={})=>{if(!so)return;const p=M.cam.position,e=M.cam.matrixWorld.elements;so.oyente(p.x,p.y,p.z,atan2(-e[8],-e[10]));so.ambiente({mz:M.CALA?.agua?1:-1,fuego:0,dia:1,viento:cl(.22+.62*vi),nube:0,tension:0,alba:0,...x,mar:mar??lp(.62,.12,ss(4,45,M.borde?.(p.x,p.z)??20))})};
/** cuánta agua hay donde pisa, para que suene a agua */
export const hondo=(M,x,z)=>M.CALA?.agua?M.CALA.agua(x,z)-M.alt(x,z):-1;
/** el brillo pequeño de lo que se puede usar */export const brillo=M=>{const cv=document.createElement('canvas');cv.width=cv.height=64;{const g=cv.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)} const br=new Sprite(M.prep(new SpriteMaterial({map:new CanvasTexture(cv),color:'#ffe6b8',transparent:true,depthWrite:false,blending:AdditiveBlending,opacity:0,fog:false}),'brillo'));br.scale.setScalar(.5);br.renderOrder=8;M.e.add(br);return br};
export async function pasea({M,lee,so,dedo},{ini,retoca=null,mar=.3,dia=1,forro=false}={}){
 const B=await bancoDe(lee,M.D.ind.huesos,GES),o=M.soldado();o.desarma();(await armario(M,lee)).viste(o,LLEVA.isla);/* los forros de la túnica, aparte y más hondos: al agacharse a por algo se veía un agujero negro */if(forro)forros(o);
 const pie=pasos(so,M),s=caminante(B,M.ob,{x:ini[0],z:ini[1],g:ini[2],armado:false,huella:(x,z,r,izq)=>{pie(x,z,{v:s.v,agach:s.agach,tumba:s.tumba,izq,h:hondo(M,x,z),t:M.U?.t?.value??0});M.CALA?.pisa?.(x,z,s.g,izq)},retoca}),cam=camara(M.cam);cam.cir=()=>M.CIR;cam.peso=1;
 const br=brillo(M);
 const niv=()=>M.CALA?.agua?M.CALA.agua(s.x,s.z):-99;
 const W={s,cam,so_:o,B,sit:null,al:1.42,t:0,tr:0,vi:0,libre:false,foco:()=>o.o.position,
  pon(x,z,g){s.pon(x,z,g);s.c.vie=[2,1.2];for(let i=0;i<50;i++)s.paso(1/50,0,0,false,-99);W.sit=null;cam.li=false;cam.yaw=g;cam.pit=.10;cam.dist=cam.d=4.1},
  /** ya sentado, mirando a g */sentado(x,z,g){s.pon(x,z,g);s.c.haz('sienta',{alto:true,rumbo:g,desde:3.8});W.sit='sentado';s.paso(1/50,0,0,false,-99);W.al=.72;cam.li=false},
  sienta(g){if(s.c.ges||W.sit)return;s.c.haz('sienta',{alto:true,rumbo:g});W.sit='baja'},levanta(){if(!W.sit)return;W.sit='alza';s.c.haz('alza')},/** la mano va a q {x,y,z} (coger.js) */coge:(q,op={})=>toma(s,q,{ob:M.ob,ritmo:1.25,...op}),
  /** brillo pequeño en lo que se puede usar */brilla(p,k=.7){br.material.opacity+=((p?k:0)*(.8+.2*sin(W.t*3.2))-br.material.opacity)*.12;if(p){br.position.set(p.x,p.y??alt(p.x,p.z)+.5,p.z);/* de lejos crece, y se ve aunque lo tape el cuerpo */const d=hypot(p.x-M.cam.position.x,p.z-M.cam.position.z);br.scale.setScalar((br.e0??=br.scale.x)*max(1,.5+d*.13));br.material.depthTest=false}},
  paso(dt,m={},{manda=true}={}){W.t+=dt;const mu=hypot(m.ox||0,m.oz||0)>.05;if(manda&&!W.sit)s.c.corta(mu);const q=!manda||W.sit||s.c.ges,ra=M.racha(s.x,s.z);W.vi+=(ra-W.vi)*(1-exp(-dt*3));const k=1.6+5.4*W.vi;s.c.vie=[M.VIE[0]*k,M.VIE[1]*k];
   if(W.sit==='baja'&&(s.c.ges?.t??9)>3.6)W.sit='sentado';if(W.sit==='alza'&&!s.c.ges)W.sit=null;
   s.mira=cam.yaw;s.alto=cam.pit-.17;for(let n=max(1,Math.ceil(dt/.034)),i=0;i<n;i++)s.paso(dt/n,q?0:m.ox||0,q?0:m.oz||0,!q&&m.corre,niv());o.viste(s.c,s.tela);W.al+=((W.sit&&W.sit!=='alza'?.72:s.agach?VISTA.agach:VISTA.alto)-W.al)*(1-exp(-dt*(s.agach?VISTA.baja:5)));if(!W.libre){cam.pon(dt,s,niv(),W.al);/* se fija, no se suma: al girar el móvil corriendo se quedaba corto */W.fb??=M.cam.fov;W.fb+=((M.cam.aspect<1?62:50)-W.fb)*(1-exp(-dt*5));const f=W.fb+cam.ab;if(abs(M.cam.fov-f)>1e-3){M.cam.fov=f;M.cam.updateProjectionMatrix()}}o.o.visible=true;if(M.mando)M.mando.hoyo=W.libre?0:cam.hueco},
  suena:x=>ambienta(M,so,W.vi,{dia,mar:M.borde?undefined:mar,...x}),
  gira(dx,dy){cam.yaw-=dx;cam.pit=cl(cam.pit+dy,-.42,.95)},rueda(d){cam.dist=cl(cam.dist+d*.003,2.4,7)}};
 return W}
