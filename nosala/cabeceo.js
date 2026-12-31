// Cómo pesa el barco grande y cómo es su mar. Es el «casco» de barco({casco}): barco.js pone el agua, la lluvia y el rayo; esto dice qué olas hay, qué forma
// tiene el barco dentro del agua, de qué color es la noche y cómo cabecea. Medidas: NAVE.md y MAR-Y-CUADRO.md. Mirando a proa (+z), la derecha es −x.
import * as T from 'three';import {rocio} from './rocio.js';
const {sin,cos,atan,abs,hypot,PI,min,max,exp,sqrt}=Math,V=T.Vector3,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export const AVANCE=2,FLOTA=.25,
 ancho=z=>3.2*max(0,1-abs(z/21.3)**(z<0?4.6:3.2))**.8+.08,
 borda=z=>z<0?.95+1.5*ss(-12.9,-14.7,z)+.9*max(0,(-z-14.7)/6.3)**2:.95+2*(max(0,z-8)/13)**1.8,
 fondo=z=>z<0?-1.9+2.5*(-z/21)**6:-1.9+1.05*(z/21)**8,
 /** por dónde corre el agua: pasillo, y a proa la cubierta */
 suelo=z=>.60+.65*ss(12.0,12.9,z);
// rumbo de donde vienen (° desde la proa), largo, alto, fase. El barco anda a 2 m/s hacia ellas: de cresta a cresta, 6,6 s
const OL=[[8,92,2.02,5.66],[-24,58,.75,6.10],[30,37,.41,1.97],[-12,23,.27,1.57],[52,14.5,.16,1.23],[-40,9,.10,5.79]].map(([a,l,A,f])=>{const k=2*PI/l,q=a*PI/180,z=-cos(q);return{x:-sin(q),z,k,w:sqrt(9.8*k)-k*z*AVANCE,A,f}});
const FORMA=`float anc(float z){return 3.2*pow(max(0.,1.-pow(abs(z/21.3),z<0.?4.6:3.2)),.8)+.08;}
float bor(float z){float p=max(0.,(-z-14.7)/6.3);return z<0.?.95+1.5*(1.-smoothstep(-14.7,-12.9,z))+.9*p*p:.95+2.*pow(max(0.,z-8.)/13.,1.8);}
float fon(float z){return z<0.?-1.9+2.5*pow(-z/21.,6.):-1.9+1.05*pow(z/21.,8.);}
uniform vec4 esp[3];uniform sampler2D tR;uniform vec2 pr_;`;
/** el cielo de la noche: azul, con una franja clara en la línea del mar; ahí se leen las llamas y, con rayo, las siluetas */
const CIELO=`vec3 cielo(vec3 d){float h=max(d.y,0.),a=max(dot(d,flD),0.);vec3 c=mix(vec3(.037,.066,.085),vec3(.0145,.0255,.0395),smoothstep(.02,.30,h));return c+fl*mix(vec3(.108,.176,.252),vec3(.019,.037,.062),smoothstep(.02,.42,h))*(.50+.56*a*a*a);}`;
const DOMO=`varying vec3 vD;void main(){vec3 d=normalize(vD),c=cielo(d);float y=max(d.y,0.);vec2 q=d.xz/(y+.15);q=vec2(dot(q,VI),dot(q,vec2(-VI.y,VI.x)));vec2 a=q*vec2(.050,.078)-vec2(t*.009,0.);
 float n=textureLod(tL,a,0.).r*.60+textureLod(tL,a*2.7+.3-vec2(t*.010,0.),0.).g*.40,m=textureLod(tL,a+normalize(flD.xz+1e-4)*.020,1.).r;float nu=smoothstep(.36,.62,n),bo=clamp((n-m)*3.2+.35,0.,1.),al=max(dot(d,flD),0.);
 c*=mix(1.14,.50,nu*smoothstep(.03,.17,y));c+=vec3(.014,.025,.031)*smoothstep(.54,.40,n)*smoothstep(.50,.07,y);
 c+=fl*vec3(.082,.120,.174)*(pow(al,16.)*1.1+pow(al,3.)*.30+.04)*mix(.05,1.25,bo)*smoothstep(.0,.12,y);
 c=mix(vec3(.022,.046,.058)+fl*vec3(.04,.07,.075),c,smoothstep(-.10,-.015,d.y));gl_FragColor=vec4(c,1.);`;
const CORTA=`float an=anc(lo.z);if(lo.y>.28&&lo.z>-13.3&&lo.z<12.3)an=4.04;float fu_=abs(lo.x)-an;if(hu>.5&&fu_<-.02&&abs(lo.z)<20.95&&lo.y<bor(lo.z)+6.0&&lo.y>fon(lo.z)-1.2)discard;`;
// espuma pegada al casco: bigote vivo en proa y banda de agua blanca que corre por los dos costados al avanzar y al clavarse
const ESPUMA=`{float az=abs(lo.z);if(hu>.5&&az<26.){float pa=smoothstep(4.,20.5,lo.z),co=smoothstep(-21.,14.,lo.z),an_=mix(1.25+1.1*pr_.x,1.75+4.1*pr_.x,pa),di_=abs(fu_)+max(0.,az-20.8)*.75;float la_=smoothstep(an_,0.,di_),en_=n2.r*.52+n4.g*.48,hi_=smoothstep(.10,.01,abs(en_-.50));float c_=la_*(.34+.85*n2.r+.45*n4.g+.30*hi_)*(.68+.48*pa*(.45+pr_.x)+.22*co*pr_.x);es=max(es,smoothstep(.38,.82,c_));}
 for(int i=0;i<3;i++)if(esp[i].w>.01){float d=distance(w.xz,esp[i].xy)/esp[i].z;if(d<1.6)es=max(es,esp[i].w*smoothstep(1.05,.30,d+(n1.r*.45+n2.r*.35+n4.g*.2-.5)*1.5)*(.72+.5*n4.r));}}`;
// el reflejo de cada llama: una columna rota en trazos cortos, estrecha lejos y ancha cerca. tR = suma de luces por rumbo (flota.js), una lectura por punto
const REFLEJOS=`{vec2 d=w.xz-cameraPosition.xz;float l=length(d),de=(cameraPosition.y-w.y)/l;vec4 r=texture2D(tR,vec2(atan(-d.x,d.y)/6.2832+.5,.5));float an=smoothstep(.035,.14,de),k=mix(r.r,r.g,an);
 if(k>.004&&l<r.b*420.){float tz=n2.g*.38+n1.r*.12+n4.r*.50,su=dot(vN.xz,-d/l);k*=smoothstep(.535-.05*k,.60,tz+su*.30)*smoothstep(.165,.04,de)*(1.-.5*clamp(es,0.,1.));o+=vec3(.50,.150,.034)*k;}}`;
/** un solo destello, corto: sube en 0,05 s, lleno hasta 0,2, a la mitad hasta 0,6 y nada en 1,4. La noche vuelve pronto */
export const relampago=u=>u<0||u>1.4?0:u<.05?u/.05:u<.2?1:u<.4?1-.45*ss(.2,.4,u):u<.6?.55:u<.95?.55-.43*ss(.6,.95,u):.12*(1-ss(.95,1.4,u));
const ZS=[-18,-12,-6,0,6,12,18],Z2=ZS.reduce((s,z)=>s+z*z,0),WP=2*PI/3.7,WB=2*PI/3.7;
/** vivo: cuánto cabecea (1 = lo del guion) · reguero: false si el barco trae su propia agua de cubierta (nave.js). Devuelve la opción «casco» de barco.js, con lo suyo colgado de M.peso al montar */
export const cabeceo=({vivo=1,reguero:RG=true}={})=>{let M,P;const S=[0,0,0],v=[0,0,0],w=[0,0,0],m=[0,0,0],U={esp:{value:[0,1,2].map(()=>new T.Vector4(0,0,1,0))},tR:{value:null},pr_:{value:new T.Vector2()}};
 {const t=new T.DataTexture(new Uint8Array(1024*4),1024,1);t.wrapS=t.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;U.tR.value=t}
 let n=0,hr=0,vr=0,esc=0,tG=9;
 return{ol:OL,lejos:[40,110,1.6],avance:AVANCE,flota:FLOTA,niebla:'.0024',LH:'vec3(-.899,.300,.320)',cielo:CIELO,domo:DOMO,forma:FORMA,corta:CORTA,espuma:ESPUMA,reflejos:REFLEJOS,brasa:'vec3(.105,.190,.205)',monta:'{vec3 l_=(mN*vec4(w,1.)).xyz;float af_=abs(l_.x)-anc(clamp(l_.z,-20.5,20.5));float fu_=smoothstep(-.1,1.6,af_)*step(-21.,l_.z)*step(l_.z,23.);float bp_=exp(-(l_.z-18.8)*(l_.z-18.8)/34.-max(0.,af_)*max(0.,af_)/14.);w.y+=(.22+.95*pr_.x)*bp_*fu_;}',racha:'15.',lluvia:'.22',U,destello:relampago,
  /** el barco es una masa en un muelle: el agua lo empuja con la cuesta que ve a todo lo largo (las olas cortas se anulan solas) y lo frena al pasar */
  pesa(M_,F,dt,tv){const x=M_.deriva.x,z=M_.deriva.z;let y=0,p=0,r=0;for(const a of ZS){const h=M_.marEn(x,z+a);y+=h/7;p+=h*a/Z2}for(const a of[-10,0,10])r+=(M_.marEn(x+2.8,z+a)-M_.marEn(x-2.8,z+a))/5.6/3;
   m[0]=y;m[1]=atan(p)*.85*vivo;m[2]=atan(r)*.80*vivo;if(!n++||dt<=0){for(let i=0;i<3;i++){w[i]=m[i];if(n<2)S[i]=m[i]}}
   if(dt>0){const k=max(1,Math.ceil(dt/.0167)),q=dt/k;for(let i=0;i<3;i++){const vm=(m[i]-w[i])/dt,W=i===2?WB:WP,Z=i===2?.32:.33;for(let j=1;j<=k;j++){const me=w[i]+vm*q*j;v[i]+=(W*W*(me-S[i])+2*Z*W*(vm-v[i]))*q;S[i]+=v[i]*q}w[i]=m[i]}}
   F.y=S[0];F.px=-S[1];F.rz=S[2]},
  arma(M_){M=M_;P=M.peso={U,/** un golpe de mar de lado: + vuelca a la izquierda */empuja(a){v[2]+=a},get proa(){return S[1]},get lado(){return S[2]},hr:0,golpes:0,corre:null,
    /** la proa se clava: agua a los dos lados, que cae en cubierta y corre por el pasillo hasta popa. Sale sola; también se puede pedir */
    clava(f=1){P.golpes++;P.cl={t:0,f};corre={t:0,f}},
    /** lo mismo, pero ya empezado: s segundos después */
    yaCorre(s,f=1){corre={t:s,f}},
    /** un golpe de mar que rompe en la borda de estribor y cae encima de los bancos, entre dos z: lámina que se rasga, gotas, y lo que rebota al caer */
    embiste(f=1,a=-11,b=5){P.em={t:0,f,a,b,n:0}},em:null,rocio:null};
   let corre=null;M.W.VI.value.set(-.80,-.60);M.lluvia.count=Math.round(M.lluvia.count*.45);{const a=M.lluvia.geometry.attributes.aZ;let s=7;for(let i=0;i<a.array.length;i++){s=s+0x6D2B79F5|0;let q=Math.imul(s^s>>>15,1|s);q=q+Math.imul(q^q>>>7,61|q)^q;a.array[i]=((q^q>>>14)>>>0)/4294967296}}/* llueve de lado y poco */P.rocio=rocio(M,U);const sab=sabanas(M),lam=lamina(M),reg=RG?reguero(M):{pon(){}},m0=M.mueve,q0=M.reloj,p=new V(),u=new V();let vp=0,h0=0;
   M.reloj=s=>{n=0;v.fill(0);corre=null;P.cl=P.em=null;P.listo=false;q0(s);P.listo=true;h0=0;tG=0};P.listo=true;
   M.mueve=dt=>{const L=m0(dt);const t=M.W.t.value;
    // cuánto le entra la proa: mar en la roda menos borda
    p.set(0,borda(19),19).applyMatrix4(M.nave.matrixWorld);const h=M.marEn(p.x,p.z)-p.y;P.hr=h;tG+=dt;
    // se dispara en la clavada real de la ola (t ≈ 5,15 s) para coincidir con el rayo de 5,4 s, sin disparo falso al inicio
    if(P.listo&&tG>3.6&&v[1]<0&&S[1]<-.145){tG=0;P.clava(cl(.72-S[1]*4.0,1.0,1.40));L.push({t:'golpe',f:P.cl.f,z:18})}h0=h;
    if(P.cl){const c=P.cl;
     // golpe principal al clavarse la proa: dos bigotes altos y pesados, más agua que barre ambos costados hacia popa
     if(c.t===0)for(const s of[-1,1])for(const[z,k,vz]of[[19.6,1.25,-2.4],[16.8,1.05,-3.8],[13.5,.85,-5.0]]){u.set(s*(ancho(z)+.22),borda(z)-.45,z).applyMatrix4(M.nave.matrixWorld);P.rocio.salta(u,[s*(4.6+1.3*c.f),5.4+2.1*c.f*k,vz],1.75*c.f*k,3.6)}
     // segundo empujón cuando la roda entra entera en la cresta + agua corriendo por las amuras
     if(c.t<.32&&c.t+dt>=.32)for(const s of[-1,1])for(const[z,k]of[[18.2,1.10],[12.0,.82]]){u.set(s*(ancho(z)+.28),borda(z)-.28,z).applyMatrix4(M.nave.matrixWorld);P.rocio.salta(u,[s*(3.9+1.1*c.f),4.5+1.7*c.f*k,-5.2],1.45*c.f*k,4.2)}
     // lo que vuelve y cae pesado sobre la cubierta de proa
     if(c.t<.62&&c.t+dt>=.62)for(const s of[-1,1]){u.set(s*2.3,borda(17)+1.8,16.8).applyMatrix4(M.nave.matrixWorld);P.rocio.salta(u,[-s*2.1,2.0,-6.2],1.35*c.f,3.2)}
     // estela de espuma y rocío que escurre por ambos costados hacia atrás
     if(c.t<.95&&c.t+dt>=.95)for(const s of[-1,1]){u.set(s*3.95,1.05,6.5).applyMatrix4(M.nave.matrixWorld);P.rocio.salta(u,[s*2.1,2.4,-5.4],1.0*c.f,5.5)}
     c.t+=dt;if(c.t>2.6)P.cl=null}
    U.pr_.value.x=max(P.cl?P.cl.f*ss(0,.16,P.cl.t)*(1-ss(1.0,2.6,P.cl.t)):0,ss(-.85,.20,h)*.85);
    sab.pon(P.cl);lam.pon(P.em);if(P.em){const c=P.em,L=c.b-c.a;
     // golpe de mar en la borda de estribor: gotas pesadas en dos tiempos que rompen sobre la regala sin cortar a los remeros
     if(c.t<.12&&c.t+dt>=.12)for(let i=0;i<5;i++){u.set(-4.15,.92,c.a+L*(.12+.19*i)).applyMatrix4(M.nave.matrixWorld);P.rocio.salta(u,[1.8+.45*(i%2),(4.6+1.0*(i*2%3)*.5)*c.f,-1.4],.95*c.f,L*.22)}
     if(c.t<.38&&c.t+dt>=.38)for(let i=0;i<4;i++){u.set(-3.95,1.10,c.a+L*(.18+.22*i)).applyMatrix4(M.nave.matrixWorld);P.rocio.salta(u,[1.35+.35*(i%2),(3.1+.8*(i%2))*c.f,-2.2],.78*c.f,L*.24)}
     // rebote bajo en la regala y los bancos de fuera
     for(const[s,x]of[[.76,-3.4],[.92,-2.8],[1.06,-3.3],[1.20,-2.3]])if(c.t<s&&c.t+dt>=s){c.n++;u.set(x,1.18,c.a+L*((c.n*.37)%1*.68+.16)).applyMatrix4(M.nave.matrixWorld);P.rocio.salta(u,[.85,1.85,-.7],.32*c.f,3.0)}
     c.t+=dt;if(c.t>2.1)P.em=null}if(corre){corre.t+=dt;if(corre.t>9)corre=null}P.corre=corre;reg.pon(corre,S[1]);return L}}}};
/** por dónde va el frente del agua a los u segundos de clavarse: borda, palo, primeras filas, escalón de popa */
export const frente=u=>{const A=[[.1,20],[.5,17],[1.8,2],[3.45,-11],[4.4,-14.15],[9,-14.15]];if(u<=A[0][0])return 21;for(let i=1;i<A.length;i++)if(u<A[i][0]){const[a,p]=A[i-1],[b,q]=A[i];return p+(q-p)*(u-a)/(b-a)}return-14.15};
// las dos sábanas de agua que abre la proa: agua oscura que sale baja y hacia los lados por las amuras (nunca una bóveda sobre la cubierta)
const sabanas=M=>{const nx=32,ny=12,P=[],I=[];for(const s of[-1,1]){const o=P.length/3;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)P.push(i/nx,j/ny,s);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=o+j*(nx+1)+i,b=a+nx+1;I.push(a,b,a+1,b,b+1,a+1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const cl_={value:new T.Vector2(9,1)};
 const o=M.pon(g,M.pinta({cl_},`uniform vec2 cl_;varying vec3 w,nn,u;void main(){float s=position.z,x=position.x,f=cl_.y,n=textureLod(tL,vec2(x*.52+s*.23,.31),0.).r,m=textureLod(tL,vec2(x*1.8+s*.37,.77),0.).g,be=pow(sin(3.1416*min(1.,x*.84+.14)),.85),z=20.2-11.0*x,t0=cl_.x-x*.28;float vy=(3.4+1.7*f)*(.55+.50*n+.15*m)*(.28+.72*be),vx=(4.6+2.4*f)*(.58+.68*m)*(.45+.55*be),T1=max(0.,t0-.05*n),T0=max(0.,t0-.48-.10*m),ta=mix(T0,T1,position.y),a=vy-10.6*ta;vec3 q=vec3(s*(anc(z)+.28+vx*ta),bor(z)-1.35+vy*ta-5.3*ta*ta,z-3.6*ta+(m-.5)*.8*ta);u=vec3(x,position.y,ta);nn=normalize(mat3(modelMatrix)*normalize(vec3(-s*a,vx,(m-.5)*2.)));vec4 W_=modelMatrix*vec4(q,1.);w=W_.xyz;gl_Position=projectionMatrix*viewMatrix*W_;}`,
 `uniform vec2 cl_;varying vec3 w,nn,u;void main(){vec3 N=normalize(nn),Vv=normalize(cameraPosition-w);if(!gl_FrontFacing)N=-N;vec4 a=texture2D(tL,vec2(u.x*3.2,u.z*.95-t*.14)),b=texture2D(tL,vec2(u.x*9.5+a.z*.12,u.z*2.4-t*.40));float n=a.r*.45+b.g*.55,ro=mix(.22,.74,smoothstep(.08,.95,u.z))+.22*smoothstep(.58,1.,u.y);float al=smoothstep(ro,ro+.075,n)*smoothstep(0.,.16,u.x+.04*n)*smoothstep(1.,.72,u.x+(n-.5)*.45)*smoothstep(0.,.10,u.y+step(u.z,.20))*smoothstep(1.30,.75,u.z);al*=smoothstep(1.55,.75,cl_.x+(n-.5)*.55);if(al<.03)discard;
 float F=.04+.96*pow(1.-abs(dot(N,Vv)),4.),es=clamp(smoothstep(ro+.15,ro+.015,n)*.88+smoothstep(.54,.72,b.g)*.68+smoothstep(.50,.92,u.y+(n-.5)*.5)*.65,0.,1.);vec3 o=vec3(.008,.024,.030)+cielo(reflect(-Vv,N))*F*.95+fl*vec3(.04,.085,.095)+brillo(w,N,Vv,78.)*1.05;o=mix(o,vec3(.64,.72,.75)*(luz(w,normalize(N+vec3(0.,.6,0.)),1.)*1.2+vec3(.050,.090,.100)),es);gl_FragColor=vec4(aire(o,w),al*mix(.52,.90,es));`,{side:2,transparent:true,depthWrite:false}),6,M.nave);o.visible=false;return{pon(c){o.visible=!!c&&c.t<1.95;if(c)cl_.value.set(c.t,c.f)}}};
// la que rompe en la borda de estribor: agua oscura y rota que corona la regala y cae hacia fuera/borde sin cortar a los remeros como una cortina
const lamina=M=>{const nx=64,ny=14,P=[],I=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)P.push(i/nx,j/ny,0);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;I.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const em={value:new T.Vector4(9,1,-11,5)};
 const o=M.pon(g,M.pinta({em},`uniform vec4 em;varying vec3 w,nn,u,lo;varying float bx_;void main(){float x=position.x,f=em.y,n=textureLod(tL,vec2(x*1.1+.17,.41),0.).r,m=textureLod(tL,vec2(x*3.7+.6,.13),0.).g,e=textureLod(tL,vec2(x*9.3,.87),0.).r,be=pow(max(0.,sin(3.1416*x)),1.05),t0=em.x-.28*abs(x-.42)-.12*n;float lob=.58+.65*smoothstep(.25,.78,n)+.45*(m-.35);float vy=(3.5+1.5*f)*lob*(.20+.80*be),vx=(.85+.50*f)*(.45+.75*m)*(.35+.65*be),T1=max(0.,t0),T0=max(0.,t0-.36-.12*m),ta=mix(T0,T1,position.y),a=vy-10.4*ta;vec3 q=vec3(-4.24+vx*ta-.18*ta*ta,.72+vy*ta-5.2*ta*ta,mix(em.z,em.w,x)-1.4*ta+(e-.45)*1.2*ta);lo=q;bx_=be;u=vec3(x*(em.w-em.z),position.y,ta);nn=normalize(mat3(modelMatrix)*normalize(vec3(-a,vx+.4,(m-.45)*3.2+(e-.45)*2.2)));w=(modelMatrix*vec4(q,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 `uniform vec4 em;varying vec3 w,nn,u,lo;varying float bx_;void main(){vec3 N=normalize(nn),Vv=normalize(cameraPosition-w);if(!gl_FrontFacing)N=-N;vec4 a=texture2D(tL,vec2(u.x*.58+.1,u.z*.42-em.x*.18)),b=texture2D(tL,vec2(u.x*1.85+a.z*.12,u.z*.95-em.x*.45)),c=texture2D(tL,vec2(u.x*4.6+b.z*.10,u.z*2.1-em.x*.90));float n=a.r*.28+b.g*.38+c.r*.34,ro=mix(.04,.74,smoothstep(.04,.98,u.z))+.22*smoothstep(.60,1.,u.y)+.34*(1.-bx_);
 // se rasga en hilos de agua desde los extremos y el borde superior; nunca un corte recto ni una sábana opaca
 float al=smoothstep(ro,ro+.065,n)*smoothstep(-.01,.10,u.y+step(u.z,.02))*smoothstep(.04,.22,bx_+(c.r-.45)*.35)*smoothstep(.74,.96,lo.y);if(al<.04)discard;N=normalize(N+vec3(b.z,a.w,c.z)*.62);
 float es=clamp(smoothstep(ro+.14,ro+.015,n)*.90+smoothstep(.54,.70,c.r*.55+b.g*.45)*.78+smoothstep(.38,.85,u.z)*.65,0.,1.),F=.04+.96*pow(1.-abs(dot(N,Vv)),4.);vec3 o=vec3(.008,.024,.030)+cielo(reflect(-Vv,N))*F*1.05+fl*vec3(.04,.09,.10)+brillo(w,N,Vv,84.)*1.25;o=mix(o,vec3(.62,.71,.74)*(luz(w,normalize(N+vec3(0.,.6,0.)),1.)*1.15+vec3(.052,.092,.104)),es);gl_FragColor=vec4(aire(o,w),al*mix(.52,.90,es));`,{side:2,transparent:true,depthWrite:false}),6,M.nave);o.visible=false;return{pon(c){o.visible=!!c&&c.t<1.8;if(c)em.value.set(c.t,c.f,c.a,c.b)}}};
// lo que corre por cubierta: baja de la proa, llena el pasillo, rompe en el escalón de popa y se vuelve cuando la proa baja
const reguero=M=>{const n=70,P=[],I=[];for(let i=0;i<=n;i++)for(const s of[-1,-.33,.33,1])P.push(s,0,19-i/n*33.15);for(let i=0;i<n;i++)for(let k=0;k<3;k++){const a=i*4+k;I.push(a,a+4,a+1,a+4,a+5,a+1)}for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const fr={value:new T.Vector4(30,40,0,0)};
 const o=M.pon(g,M.pinta({fr},`uniform vec4 fr;varying vec3 w,lo;void main(){vec3 q=position;float z=q.z,an=mix(.58,max(.1,anc(z)-.25),smoothstep(12.4,13.2,z)),n=textureLod(tL,vec2(q.x*.21+.3,z*.07+t*.12),0.).r,d=z-fr.x;q.x*=an;q.y=.60+.65*smoothstep(12.0,12.9,z)+.020+.055*smoothstep(.0,.8,d)*smoothstep(fr.y,fr.y-6.,z)*(.5+n)+.11*smoothstep(1.3,.2,abs(d-.35))*(.4+1.2*n)+fr.w*smoothstep(1.6,0.,z+14.15)*(.10+.42*n);lo=q;vec4 W_=modelMatrix*vec4(q,1.);w=W_.xyz;gl_Position=projectionMatrix*viewMatrix*W_;}`,
 `uniform vec4 fr;varying vec3 w,lo;void main(){vec4 n1=texture2D(tL,vec2(lo.x*.33,lo.z*.12+fr.z*.13)),n2=texture2D(tL,vec2(lo.x*.95,lo.z*.36+fr.z*.4)+n1.zw*.12);float n=n1.r*.55+n2.g*.45,d=lo.z-fr.x+(n-.5)*2.2,a=smoothstep(.0,.25,d)*smoothstep(fr.y,fr.y-5.,lo.z+(n1.g-.5)*4.);if(a<.02)discard;vec3 Vv=normalize(cameraPosition-w),N=normalize(vec3(n1.z*.20+n2.z*.16,1.,n1.w*.20+n2.w*.16));
 float F=.03+.97*pow(1.-max(dot(N,Vv),0.),5.),es=max(smoothstep(1.5,.15,d)*(.35+.9*n2.r),smoothstep(.56,.70,n2.r*.5+n1.g*.5)*.55);es=max(es,fr.w*smoothstep(-12.6,-14.,lo.z)*(.4+.8*n2.r));vec3 R=reflect(-Vv,N);R.y=abs(R.y);vec3 o=vec3(.012,.026,.032)+cielo(R)*F+brillo(w,N,Vv,60.)*1.2;o=mix(o,vec3(.62,.70,.72)*(luz(w,N,1.)*1.1+vec3(.060,.110,.120)),clamp(es,0.,1.)*.85);gl_FragColor=vec4(aire(o,w),a*mix(.80,.96,min(1.,es)));`,{transparent:true,depthWrite:false,side:2}),3,M.nave);o.visible=false;let co=0;
 return{pon(c,pr){o.visible=!!c;if(!c){co=0;return}const u=c.t,f=frente(u);co+=(u<4.4?6:-3*cl(-pr*12,-1,1))*.0167;fr.value.set(f,u<4.4?f+10+8*ss(.5,3,u):f+18-17*ss(4.4,8.8,u),co,u>4.1?ss(4.1,4.5,u)*(1-ss(4.6,5.6,u))*c.f:0)}}};
/** la cabeza del que mira: quita el 80 % del balanceo y el 58 % del cabeceo (las manos siguen dentro del cuadro cuando cae la proa), y llega 0,25 s tarde */
export const cabeza=(M,{x=-.6,y=3.70,z=-16.6,yaw=3.6*PI/180,pit=-12*PI/180}={})=>{let a=null,b=0;const e=new T.Euler(0,0,0,'YXZ'),k={x,y,z,yaw,pit};k.pon=(cam,dt)=>{const S=M.peso,q=1-exp(-max(0,dt)/.25);if(a===null||dt<=0){a=S.proa;b=S.lado}else{a+=(S.proa-a)*q;b+=(S.lado-b)*q}cam.position.set(k.x,k.y,k.z).applyMatrix4(M.nave.matrixWorld);e.set(k.pit+.42*a,PI-k.yaw,-.20*b);cam.quaternion.setFromEuler(e);cam.updateMatrixWorld()};k.suelta=()=>{a=null};return k};
