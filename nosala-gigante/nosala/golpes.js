// Lo que salta cuando algo pega: polvo del suelo, briznas de hierba y gotas. Un solo dibujo de puntos para todo, siempre los mismos, que se reutilizan.
import * as T from 'three';import {alt} from './terreno.js';import {mata} from './isla.js';
const {random:az,sin,cos,PI,max,min}=Math,NP=260;
export function golpes(M,{/** de día: el polvo y la arena van con la luz del sol, no con la de la noche */dia=0}={}){const{sueltos,W,e}=M,G=new T.BufferGeometry(),p=new Float32Array(NP*3),v=new Float32Array(NP*4).fill(-99),c=new Float32Array(NP*4),tt={value:0};
 for(const[n,a,q]of[['position',p,3],['aV',v,4],['aC',c,4]])G.setAttribute(n,new T.BufferAttribute(a,q).setUsage(T.DynamicDrawUsage));
 // aV = velocidad y cuándo nació. aC = qué es (0 polvo, 1 brizna, 2 gota, 3 terrón, 3.3 arena, 4 agua), tamaño en metros, cuánto dura, y suelo (altura a la que se para)
 const mt=sueltos({tt,uDi:{value:dia},VI:W.VI,fg:W.fg},new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`attribute vec4 aV,aC;uniform float tt,uDi;uniform vec2 VI,uRes;uniform vec4 fg[2];varying vec4 q_;varying vec3 c_;
void main(){float s=tt-aV.w,u=s/aC.z;if(u<0.||u>1.){gl_Position=vec4(0.,0.,2.,0.);gl_PointSize=0.;return;}
 vec3 q=position;float g=fract(position.x*91.7+position.z*37.1+aV.x*5.3),r;
 if(aC.x<.5){float k=(1.-exp(-3.2*s))/3.2;q+=aV.xyz*k;q.xz+=VI*s*s*.5;q.y+=.10*s;r=aC.y*(.45+1.1*sqrt(u));q_=vec4(0.,(1.-u)*(1.-u)*smoothstep(0.,.05,u),g*6.28+s*.5,r);}
 else{q+=aV.xyz*s;q.y-=4.9*s*s;if(aC.x<1.5)q.xz+=VI*s*s*.6;bool en=q.y<=aC.w;q.y=max(q.y,aC.w);r=aC.y;q_=vec4(aC.x,smoothstep(1.,.7,u),en?1.5:g*6.28+s*(8.+7.*g),r);}
 vec3 l=vec3(.036,.046,.066);for(int i=0;i<2;i++){vec3 d=fg[i].xyz-q;l+=vec3(.95,.36,.10)*fg[i].w*.16/(.5+dot(d,d)*.22);}
 c_=(aC.x<.5?vec3(6.2,5.2,4.4):aC.x<1.5?mix(vec3(1.5,2.1,1.0),vec3(2.9,2.8,1.6),g):aC.x<2.5?vec3(3.2,.16,.12):aC.x<3.5?vec3(1.5,1.15,.85):vec3(4.,4.6,5.))*l;
 c_=mix(c_,aC.x<.5?vec3(1.05,.76,.45):aC.x<1.5?mix(vec3(.10,.17,.05),vec3(.32,.30,.12),g):aC.x<2.5?vec3(.35,.02,.015):aC.x<3.5?(aC.x<3.2?vec3(.21,.135,.07):vec3(.60,.43,.25))*(.6+.8*g):vec3(.85,1.,1.05),uDi);
 vec4 o=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*o;float px=r*projectionMatrix[1][1]*.5/uRes.y/max(.3,-o.z);gl_PointSize=clamp(px,aC.x<.5?2.:1.6,220.);q_.y*=aC.x<.5?smoothstep(.5,2.2,-o.z)*min(1.,px/2.):1.;}`,
 fragmentShader:`varying vec4 q_;varying vec3 c_;void main(){vec2 u=gl_PointCoord*2.-1.;float a=q_.z,s=sin(a),c=cos(a);u=vec2(c*u.x-s*u.y,s*u.x+c*u.y);float o;
 if(q_.x<.5){float r=length(u);o=.60*q_.y*smoothstep(1.,.15,r+.16*sin(u.x*5.+a*3.)*sin(u.y*6.+a));}
 else if(q_.x<1.5)o=q_.y*step(abs(u.y),.16*(1.-abs(u.x)));else o=q_.y*smoothstep(1.,.6,length(u*vec2(1.,1.5)));
 if(o<.01)discard;gl_FragColor=vec4(pow(c_/(1.+c_*.55),vec3(.4545)),o);}`}));
 const m=new T.Points(G,mt);m.frustumCulled=false;m.renderOrder=7;m.visible=false;e.add(m);let k=0,t=0,hasta=0;const luego=[];
 const echa=(q,x,y,z,vx,vy,vz,ta,du,su)=>{const j=k++%NP;p.set([x,y,z],j*3);v.set([vx,vy,vz,t],j*4);c.set([q,ta,du,su],j*4);hasta=max(hasta,t+du);m.visible=true;for(const n in G.attributes)G.attributes[n].needsUpdate=true};
 const L={m,
  /** polvo en corro: n bocanadas, a r metros, con fuerza f. Entre la hierba sale menos polvo y saltan briznas */
  suelo(x,z,{n=10,r=.4,f=1,h=1}={}){const y=alt(x,z),g=mata(x,z)>-.1,P=Math.round(n*(g?.6:1)),B=g?Math.round(n*h):0;
   for(let i=0;i<P;i++){const a=az()*2*PI,q=r*(.3+.7*az()),w=f*(.5+az());echa(0,x+sin(a)*q,y+.15,z+cos(a)*q,sin(a)*w*1.5,(.4+1.1*az())*w+.2,cos(a)*w*1.5,(.35+.55*az())*(.55+.45*f),.9+.9*az(),y)}
   for(let i=0;i<B;i++){const a=az()*2*PI,q=r*az(),w=f*(.6+az());echa(1,x+sin(a)*q,y+.15,z+cos(a)*q,sin(a)*w*1.3,1.9*w+1.1,cos(a)*w*1.3,.16+.20*az(),.9+.7*az(),alt(x+sin(a)*w,z+cos(a)*w)+.02)}
   if(f>1.2)for(let i=0;i<n*.7;i++){const a=az()*2*PI,q=r*az(),w=f*(.4+az());echa(3,x+sin(a)*q,y+.1,z+cos(a)*q,sin(a)*w,2.1*w+.6,cos(a)*w,.035+.09*az()*az(),1.4+az(),alt(x+sin(a)*w,z+cos(a)*w)+.02)}},
  /** gotas: salen hacia atrás, por donde entró la flecha */
  gotas(x,y,z,dx,dz,n=14){const l=Math.hypot(dx,dz)||1,y0=alt(x,z)+.02;for(let i=0;i<n;i++){const w=.7+2.2*az();echa(2,x,y,z,-dx/l*w+(az()-.5)*1.7,.3+1.7*az(),-dz/l*w+(az()-.5)*1.7,.030+.045*az(),1.2+.9*az(),y0)}},
  /** el pie de quien corre: arena que salta hacia atrás y algo de polvo; en mojado, gotas; entre la hierba, briznas. Andando no salta nada. que = el suelo (pasos.js) */
  pisa(x,z,s,que){const M=s.marcha,v=s.v;if(!M||s.agach||s.tumba||v<M.corro)return;const e=min(1,max(0,(v-M.corro)/(M.esprinta-M.corro))),S=-sin(s.g),C=-cos(s.g),y=alt(x,z),agua=que==='agua'||que==='arena-mojada'||que==='barro',ve=que==='cesped'||que==='campo';if(que==='roca')return;
   const n=Math.round((agua?4:5)+(agua?9:9)*e);for(let i=0;i<n;i++){const w=(.5+1.1*az())*(.7+1.1*e),l=(az()-.5)*1.1,Y=agua&&que==='agua'?s.y+max(0,s.agua||0):y;echa(agua?4:ve?1:que==='arena'?3.3:3,x+(az()-.5)*.14,Y+.04,z+(az()-.5)*.14,S*w+C*l,(ve?.9:1.1)*(.5+az())*(.7+.7*e),C*w-S*l,ve?.09+.09*az():agua?.018+.030*az()*(1+e):/* granos, no pegotes */.008+.018*az()*az()*(1+e),.8+.4*az(),Y-(agua?.02:0))}
   if(!agua&&!ve)for(let i=0;i<1+Math.round(2.4*e);i++)echa(0,x,y+.05,z,S*(.3+.8*az())*(.5+e),.18+.3*az(),C*(.3+.8*az())*(.5+e),(.13+.13*az())*(.7+.6*e),.55+.35*az(),y)},
  tras(s,f){luego.push([s,f])},
  paso(dt){t+=dt;tt.value=t;for(let i=luego.length;i--;)if((luego[i][0]-=dt)<=0)luego.splice(i,1)[0][1]();if(t>hasta)m.visible=false},
  limpia(){luego.length=0;hasta=0;v.fill(-99);G.attributes.aV.needsUpdate=true;m.visible=false}};return L}
