// Un soldado que anda por un sitio tranquilo, sin peleas: cuerpo, capa, viento, cámara detrás y sonido. Lo usan la tarde y el alba.
import {alt,cl,ss,lp} from './terreno.js';import {caminante,camara} from './andar.js';import {une,banco,ang} from './mov.js';import {pasos} from './pasos.js';import {armario,LLEVA} from './ropa.js';import {Sprite,SpriteMaterial,CanvasTexture,AdditiveBlending} from 'three';
const {hypot,sin,cos,atan2,PI,abs,exp,max}=Math,js=b=>JSON.parse(new TextDecoder().decode(b)),GES=['coge','tira','cae','levanta','sienta','alza'];
/** el oído en la cámara, y el fondo: mar según lo cerca que esté, viento según la racha */
export const ambienta=(M,so,vi=.2,{mar,...x}={})=>{if(!so)return;const p=M.cam.position,e=M.cam.matrixWorld.elements;so.oyente(p.x,p.y,p.z,atan2(-e[8],-e[10]));so.ambiente({mz:M.CALA?.agua?1:-1,fuego:0,dia:1,viento:cl(.22+.62*vi),nube:0,tension:0,alba:0,...x,mar:mar??lp(.62,.12,ss(4,45,M.borde?.(p.x,p.z)??20))})};
/** cuánta agua hay donde pisa, para que suene a agua */
export const hondo=(M,x,z)=>M.CALA?.agua?M.CALA.agua(x,z)-M.alt(x,z):-1;
export async function pasea({M,lee,so,dedo},{ini,retoca=null,mar=.3,dia=1}={}){
 const[a,b,c,d,e,f,g_,h_]=await Promise.all(['mov.json','mov.bin','mov2.json','mov2.bin','ges.json','ges.bin','esp.json','esp.bin'].map(lee)),B=banco(...une([[js(a),b],[js(c),d,t=>t==='s'||t==='k'?t:null],[js(e),f,(t,n)=>GES.includes(n)?'G':null],[js(g_),h_,()=>'e']]),M.D.ind.huesos),o=M.soldado();o.desarma();(await armario(M,lee)).viste(o,LLEVA.isla);
 const pie=pasos(so,M),s=caminante(B,M.ob,{x:ini[0],z:ini[1],g:ini[2],armado:false,huella:(x,z,r,izq)=>{pie(x,z,{v:s.v,agach:s.agach,izq,h:hondo(M,x,z),t:M.U?.t?.value??0});M.CALA?.pisa?.(x,z,s.g,izq)},retoca}),cam=camara(M.cam);cam.tapa=(x,z)=>{for(const[a,b,R]of M.CIR||[])if((x-a)**2+(z-b)**2<(R+.22)**2)return true;return false};
 const cv=document.createElement('canvas');cv.width=cv.height=64;{const g=cv.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}
 const br=new Sprite(M.prep(new SpriteMaterial({map:new CanvasTexture(cv),color:'#ffe6b8',transparent:true,depthWrite:false,blending:AdditiveBlending,opacity:0,fog:false}),'brillo'));br.scale.setScalar(.5);br.renderOrder=8;M.e.add(br);
 const niv=()=>M.CALA?.agua?M.CALA.agua(s.x,s.z):-99;
 const W={s,cam,so_:o,B,sit:null,al:1.42,t:0,tr:0,vi:0,libre:false,foco:()=>o.o.position,
  pon(x,z,g){s.pon(x,z,g);s.c.vie=[2,1.2];for(let i=0;i<50;i++)s.paso(1/50,0,0,false,-99);W.sit=null;cam.li=false;cam.yaw=g;cam.pit=.10;cam.dist=cam.d=4.1},
  /** ya sentado, mirando a g */sentado(x,z,g){s.pon(x,z,g);s.c.haz('sienta',{alto:true,rumbo:g,desde:3.8});W.sit='sentado';s.paso(1/50,0,0,false,-99);W.al=.72;cam.li=false},
  sienta(g){if(s.c.ges||W.sit)return;s.c.haz('sienta',{alto:true,rumbo:g});W.sit='baja'},levanta(){if(!W.sit)return;W.sit='alza';s.c.haz('alza')},coge(x,z){s.c.haz('coge',{ritmo:1.25,rumbo:atan2(x-s.x,z-s.z)})},
  /** brillo pequeño en lo que se puede usar */brilla(p,k=.7){br.material.opacity+=((p?k:0)*(.8+.2*sin(W.t*3.2))-br.material.opacity)*.12;if(p){br.position.set(p.x,p.y??alt(p.x,p.z)+.5,p.z);/* de lejos crece, y se ve aunque lo tape el cuerpo */const d=hypot(p.x-M.cam.position.x,p.z-M.cam.position.z);br.scale.setScalar((br.e0??=br.scale.x)*max(1,.5+d*.13));br.material.depthTest=false}},
  paso(dt,m={},{manda=true}={}){W.t+=dt;const mu=hypot(m.ox||0,m.oz||0)>.05,q=!manda||W.sit||s.c.ges,ra=M.racha(s.x,s.z);W.vi+=(ra-W.vi)*(1-exp(-dt*3));const k=1.6+5.4*W.vi;s.c.vie=[M.VIE[0]*k,M.VIE[1]*k];
   if(W.sit==='baja'&&(s.c.ges?.t??9)>3.6)W.sit='sentado';if(W.sit==='alza'&&!s.c.ges)W.sit=null;
   if(manda&&mu&&s.v>.4&&(W.mo?.mirado()??9)>1.5){const d=ang(s.g-cam.yaw);cam.yaw+=sin(d)*(abs(d)>2.4?0:1)*.55*dt}
   s.mira=cam.yaw;s.alto=cam.pit-.17;for(let n=max(1,Math.ceil(dt/.034)),i=0;i<n;i++)s.paso(dt/n,q?0:m.ox||0,q?0:m.oz||0,!q&&m.corre,niv());o.viste(s.c,s.tela);W.al+=((W.sit&&W.sit!=='alza'?.72:s.agach?1.02:1.42)-W.al)*(1-exp(-dt*5));if(!W.libre)cam.pon(dt,s,niv(),W.al);o.o.visible=W.libre||cam.d>.8},
  suena:x=>ambienta(M,so,W.vi,{dia,mar:M.borde?undefined:mar,...x}),
  gira(dx,dy){cam.yaw-=dx;cam.pit=cl(cam.pit+dy,-.42,.95)},rueda(d){cam.dist=cl(cam.dist+d*.003,2.4,7)}};
 return W}
