// El suelo de la lid: una playa con sitios distintos y memoria de lo que le pasa. Donde se pelea, barro pisoteado; alrededor, arena mojada con las ondas que dejó la marea; franjas de lo que trajo el mar; y la orilla, con olas.
//   const S=suelo({r,p,...});   S.mapa (alturas) · S.zona (qué hay en cada sitio) · S.pone(alt) material del suelo · S.estampa() lo pendiente · S.pisa, S.surco, S.cuerpo, S.terron, S.sangre · S.rastro(hombres,J,dt) mira los pies de verdad
// La memoria es un mapa de 14 × 14 m (1024 puntos: catorce milímetros) donde cada marca se dibuja UNA vez y se queda: rojo, cuánto baja el suelo; verde, cuánto de liso lo ha dejado; azul, si guarda agua; y aparte (alfa), la sangre. Una pisada borra lo que había debajo, menos la sangre, que se revuelve con el barro.
import * as T from 'three';import {cl,ss,lp} from './terreno.js';import {PANO} from './texturas.js';import {J,qrot} from './cuerpo.js';
const {sin,cos,abs,hypot,PI,min,max,exp,floor,atan2}=Math,f4=x=>x.toFixed(4),v2=a=>`vec2(${a.map(f4)})`;
/** tamaños: losa pisada, losa de ondas, losa de grano (metros de lado); relieve entero de la losa pisada; medio lado y centro de la memoria */
export const LA=3.1,LO=1.9,LG=.52,HA=.15,ZP=7,CP=[.9,-1.2],NP=1024;
const PA=2.4,PO=1.1,PG=3.2,GI=.62,cg=cos(GI),sg=sin(GI);// pendiente mayor que guarda cada losa, y el giro del grano (para que no case con nada)
/** el mapa se tuerce un poco: así la losa no hace cuadrícula de lejos. Igual en la tarjeta y aquí */
const TUERCE=`vec2 tuerce(vec2 P){return P+vec2(sin(P.y*.43+1.3)*.62+sin(P.y*1.07+P.x*.31)*.17,sin(P.x*.39+.4)*.62+sin(P.x*.97-P.y*.27)*.17);}`;
const tuerce=(x,z)=>[x+sin(z*.43+1.3)*.62+sin(z*1.07+x*.31)*.17,z+sin(x*.39+.4)*.62+sin(x*.97-z*.27)*.17];
/** el mar entra desde aquí hacia el norte */
export const cuesta=z=>ss(20,52,-z)*.9;
const CUESTA=`float cuesta(float z){return smoothstep(20.,52.,-z)*.9;}`;
export const DEBG=`vec4 debg(vec4 q){return vec4((q.rg*2.-1.)*${f4(PG)},q.ba);}\n`;
// ---------- las losas, pintadas con fórmulas ----------
const FO=`float sq(float x){return x*x;}
vec2 h2(vec2 i,float pe,float s){i=mod(i,pe)+s;return fract(sin(vec2(dot(i,vec2(127.1,311.7)),dot(i,vec2(269.5,183.3))))*43758.5453);}
float p3(vec2 u,float pe,float s){return pn(u*pe,pe,s)*.54+pn(u*pe*2.,pe*2.,s+17.)*.27+pn(u*pe*4.,pe*4.,s+34.)*.135;}
/* la planta de una sandalia, en metros (y, hacia la punta): distancia al borde y cuánto aprieta */vec2 planta(vec2 q,float n){float t=q.y/.135,w=.029+.017*exp(-sq((t-.42)/.40))+.006*exp(-sq((t+.72)/.30));float d=length(vec2(q.x,max(abs(q.y)-.135+w,0.)))-w+n;return vec2(d,.70+.30*smoothstep(.15,.7,t)+.30*smoothstep(-.35,-.8,t));}
/* terrones: trozos sueltos de canto blando */float terron(vec2 u,float pe,float s){vec2 p=u*pe,i=floor(p),f=p-i;float a=9.,b=9.;vec2 id=vec2(0.),da=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=h2(i+g,pe,s);vec2 d=g+r-f;float q=dot(d,d);if(q<a){b=a;a=q;id=i+g;da=d;}else b=min(b,q);}vec2 r=h2(id,pe,s+57.);float k=sqrt(b)-sqrt(a);return smoothstep(-.08,.55+.40*r.x,k)*(.20+.95*r.y)+dot(da,h2(id,pe,s+91.)-.5)*.8*smoothstep(0.,.3,k);}`;
// barro pisado: pisadas encima de pisadas (la última borra lo de debajo), resbalones y terrones a corros. En metros, y al final en partes de HA
const pisadoH=p=>p(FO+`void pasos(inout float h,vec2 u,float pe,float s,float hay,float D){vec2 p=u*pe,i=floor(p);float L=${f4(LA)}/pe,n=(pn(u*70.,70.,s)-.5)*.007+(pn(u*23.,23.,s+3.)-.5)*.012;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=i+vec2(x,y),r=h2(g,pe,s),q=h2(g,pe,s+31.);if(q.y>hay)continue;float a=(q.x*.7+.3*floor(q.x*2.)/2.)*6.2832,c=cos(a),e=sin(a);vec2 d=(p-g-.5-(r-.5)*.9)*L;d=vec2(c*d.x-e*d.y,e*d.x+c*d.y);vec2 k=planta(d,n);float co=smoothstep(.010,-.014,k.x),de=D*(.55+.6*r.x);h=mix(h,h*.25-de*k.y,co)+de*.32*exp(-sq((k.x-.020)/.017))*(.5+1.3*smoothstep(-.10,.13,d.y)*r.y);}}
void surcos(inout float h,vec2 u,float pe,float s){vec2 p=u*pe,i=floor(p);float L=${f4(LA)}/pe,n=(pn(u*19.,19.,s+3.)-.5)*.03;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=i+vec2(x,y),r=h2(g,pe,s),q=h2(g,pe,s+31.);if(q.y>.22)continue;float a=q.x*6.2832,c=cos(a),e=sin(a),l=.10+.20*r.x*r.x;vec2 d=(p-g-.5-(r-.5)*.8)*L;d=vec2(c*d.x-e*d.y,e*d.x+c*d.y);d.x+=.05*sin(d.y*5.+r.y*6.);float t=d.y/l,k=length(vec2(d.x,max(abs(d.y)-l,0.)))-.046+n*(.6+.4*t),co=smoothstep(.012,-.016,k);h=mix(h,-.024-.016*t+.0025*(sin(d.x*240.+n*160.)+sin(d.x*137.+r.y*9.)),co)+(.012+.020*smoothstep(.2,1.,t))*exp(-sq((k-.022)/.018));}}
void main(){vec2 u=uu;float ma=smoothstep(.44,.62,p3(u,5.,91.));float h=(p3(u,4.,5.)-.47)*.085+(p3(u,11.,55.)-.47)*.024;vec2 k=u+vec2(pn(u*22.,22.,9.)-.5,pn(u*22.,22.,29.)-.5)*.034+vec2(pn(u*60.,60.,19.)-.5,pn(u*60.,60.,39.)-.5)*.008;
 h+=((terron(k,24.,3.)-.42)*.042+(terron(k,52.,13.)-.42)*.020)*(.12+.88*ma);
 pasos(h,u,7.,2.,.46,.026);surcos(h,u,4.,71.);pasos(h,u+.31,8.,17.,.30,.034);h+=(terron(k+.4,40.,83.)-.30)*.022*smoothstep(.60,.72,p3(u,7.,191.));pasos(h,u+.77,6.,43.,.42,.038);
 h+=(pn(u*120.,120.,61.)-.5)*.0032+(pn(u*300.,300.,7.)-.5)*.0016;gl_FragColor=vec4(h/${f4(HA)}+.5,0.,0.,1.);}`,1024,1024,{mip:false,wy:T.RepeatWrapping});
// ondas de la bajada: crestas largas que se juntan y se parten, con el lado del mar más tendido, y agujeros de gusano
const ondasH=p=>p(FO+`void main(){vec2 u=uu;float w=(p3(u,3.,7.)-.47)*6.5+(p3(u,8.,37.)-.47)*1.9;float f=u.y*24.+w,q=fract(f);float o=q<.68?smoothstep(0.,1.,q/.68):1.-smoothstep(0.,1.,(q-.68)/.32);float a=smoothstep(.36,.60,p3(u,4.,71.));
 float h=o*.0085*(.12+.88*a)+(p3(u,5.,11.)-.47)*.026+(pn(u*90.,90.,3.)-.5)*.0012;
 {vec2 p=u*13.,i=floor(p),d=p-i-.5-(h2(i,13.,5.)-.5)*.6;vec2 r=h2(i,13.,45.);if(r.x<.16){float l=length(d)*.146;h+=.007*exp(-sq((l-.011)/.006))-.010*exp(-sq(l/.005));}}
 gl_FragColor=vec4(h/.05+.4,0.,0.,1.);}`,512,512,{mip:false,wy:T.RepeatWrapping});
// grano: pegotes, arena gorda y alguna china
const granoH=p=>p(FO+`float grava(vec2 u,float pe,float s,float hay){vec2 p=u*pe,i=floor(p),f=p-i;float h=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=h2(i+g,pe,s),q=h2(i+g,pe,s+33.);if(q.x>hay)continue;vec2 d=g+r-f;d.x*=.7+q.y*.7;h=max(h,sqrt(max(0.,1.-dot(d,d)/(.04+.09*q.y))));}return h;}
void main(){vec2 u=uu;vec2 k=u+vec2(pn(u*14.,14.,9.)-.5,pn(u*14.,14.,29.)-.5)*.07;float ch=grava(u,22.,8.,.10)*.7+grava(u,55.,18.,.12)*.4;float h=.36+(terron(k,10.,3.)-.42)*.30+(p3(u,9.,45.)-.47)*.42+(p3(u,34.,5.)-.47)*.26+(pn(u*96.,96.,61.)-.5)*.17+(pn(u*210.,210.,81.)-.5)*.13+ch*.22;gl_FragColor=vec4(h,ch,0.,1.);}`,512,512,{mip:false,wy:T.RepeatWrapping});
/** de altura a losa: pendiente, altura y, en la cuarta, el sol que llega (o lo que traiga la segunda casilla) */
const losa=(p,tH,n,K,P,LAD,TAN)=>p(`uniform sampler2D tH;float H(vec2 u){return textureLod(tH,u,0.).r;}
void main(){const float E=1./${n}.,K=${f4(K)};float h=H(uu);vec2 s=vec2(H(uu+vec2(E,0.))-H(uu-vec2(E,0.)),H(uu+vec2(0.,E))-H(uu-vec2(0.,E)))/(2.*E)*K;float o=1.;
${LAD?`for(int i=1;i<=30;i++){float d=float(i)*float(i)*.00016+float(i)*.0008;float g=(H(uu+${v2(LAD)}*d)-h)*K-d*${f4(TAN)};o=min(o,1.-smoothstep(-.03,.08,g/d));}`:'o=textureLod(tH,uu,0.).g;'}
 gl_FragColor=vec4(clamp(s/${f4(P)},-1.,1.)*.5+.5,clamp(h,0.,1.),o);}`,n,n,{un:{tH:{value:tH}},wy:T.RepeatWrapping,tipo:T.UnsignedByteType});
/** las franjas donde el mar deja lo que trae: z de cada una a lo largo de x */
const FR=[[3.9,.7,.33,0],[-5.4,.9,.27,2],[-10.9,1.3,.19,4],[-17.2,1.6,.14,1]];
export const franja=(i,x)=>{const[z,a,k,f]=FR[i];return z+a*sin(x*k+f)+.35*a*sin(x*k*2.7+f*3)};
// qué hay en cada sitio: rojo, pisoteado; verde, mojado; azul, tono (limo oscuro … arena clara); alfa, restos del mar
const zonas=(p,tH,NM,ZM,AG)=>p(`uniform sampler2D tH;void main(){vec2 P=(uu*2.-1.)*${f4(ZM)};float h=texture2D(tH,uu).r-(${f4(AG)}),n=qf(P*.55+11.)-.5,n2=qf(P*1.6+31.)-.5;
 float d=length((P-vec2(.8,-1.6))*vec2(1.,.80))+n*3.4+n2*1.1,nu=smoothstep(5.6,3.3,d);/* donde se pelea */
 float ve=1.-smoothstep(.022,.075,abs(qf(P*.17+5.)-.48)+n2*.03),co=smoothstep(.50,.60,qf(P*.30+vec2(21.,3.))+n2*.12);/* sendas y corros donde también se ha peleado */
 float pi=max(nu,max(ve*.8,co)*smoothstep(-24.,-17.,P.y));/* y en medio de la pelea quedan calvas que nadie ha pisado, con sus ondas */pi*=1.-.88*smoothstep(.50,.58,qf(P*.62+vec2(4.,51.))+n2*.10);
 float re=0.;${FR.map(([z,a,k,f])=>`{float c=${f4(z)}+${f4(a)}*sin(P.x*${f4(k)}+${f4(f)})+${f4(a*.35)}*sin(P.x*${f4(k*2.7)}+${f4(f*3)}),e=(P.y-c+n2*.9)/.34;re=max(re,exp(-e*e)*smoothstep(.36,.60,qf(P*vec2(.8,.8)+${f4(z)})));}`).join('')}
 float mo=clamp(1.05-h/.135+n*1.0,0.,1.);gl_FragColor=vec4(pi,mo,clamp(.5+(qf(P*.24+71.)-.5)*2.2+n2*.7,0.,1.),re*(1.-.75*nu));}`,NM,NM,{un:{tH:{value:tH}},wx:T.MirroredRepeatWrapping,wy:T.MirroredRepeatWrapping,tipo:T.UnsignedByteType});

export function suelo({r,p,tL,h2,NM,ZM,AGUA,LAD,TAN,sueltos,tira_,cal=1,aniso=4}){
 const h1=pisadoH(p),tA=losa(p,h1,1024,HA/LA,PA,LAD,TAN),h3=ondasH(p),tO=losa(p,h3,512,.05/LO,PO),h4=granoH(p),tG=losa(p,h4,512,.030/LG,PG),tZ=zonas(p,h2,512,ZM,AGUA);h3.renderTarget.dispose();h4.renderTarget.dispose();[tA,tO,tG,tZ].forEach(tira_);tA.anisotropy=tO.anisotropy=tG.anisotropy=min(4,aniso);tZ.generateMipmaps=true;
 // lo mismo, en la memoria de aquí: para dejar cosas encima del barro
 const N1=512,gra=new Float32Array(N1*N1),zo=new Uint8Array(512*512*4);{const b=new Uint16Array(1024*1024*4),h=T.DataUtils.fromHalfFloat;r.readRenderTargetPixels(h1.renderTarget,0,0,1024,1024,b);for(let j=0;j<N1;j++)for(let i=0;i<N1;i++)gra[j*N1+i]=h(b[(j*2048+i*2)*4]);r.readRenderTargetPixels(tZ.renderTarget,0,0,512,512,zo)}h1.renderTarget.dispose();
 const zonaEn=(x,z,k=0)=>{const q=v=>{v=(v/(2*ZM)+.5);v=abs(((v%2)+2)%2);if(v>1)v=2-v;return cl(v*512|0,0,511)};return zo[(q(z)*512+q(x))*4+k]/255},
  relieve=(x,z,m)=>{const[a,b]=tuerce(x,z),u=a/LA,v=b/LA,q=gra[((v-floor(v))*N1|0)%N1*N1+((u-floor(u))*N1|0)%N1],k=zonaEn(x,z)*(1-.75*(1-ss(0,.07,m-AGUA)));return(q-.5)*HA*k+.018*k};
 // ---------- la memoria ----------
 const rt=new T.WebGLRenderTarget(NP,NP,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});tira_({dispose:()=>rt.dispose()});
 const NQ=128,CO=[],SA=[],g=tira_(new T.InstancedBufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const aE=new T.InstancedBufferAttribute(new Float32Array(NQ*4),4),aF=new T.InstancedBufferAttribute(new Float32Array(NQ*4),4);g.setAttribute('aE',aE);g.setAttribute('aF',aF);
 // aE: x, z, medio largo, rumbo · aF: qué es (0 pie, 1 surco, 2 cuerpo, 3 terrón; la sangre va en su pasada), medio ancho, cuánto, azar (y su parte entera, el agua en décimas)
 const VS=`attribute vec4 aE,aF;varying vec2 q;varying vec2 W;flat varying vec4 F;flat varying vec2 M;void main(){vec2 m=vec2(aF.y,aE.z)+.075+aF.y*.45;q=position.xy*m;F=aF;M=aE.zw;float c=cos(aE.w),s=sin(aE.w);W=aE.xy+vec2(q.x*c+q.y*s,-q.x*s+q.y*c);gl_Position=vec4((W-${v2(CP)})/${f4(ZP)},0.,1.);}`;
 const mezcla=(fs,b)=>tira_(new T.ShaderMaterial({uniforms:{tL:{value:tL}},depthTest:false,depthWrite:false,transparent:true,blending:T.CustomBlending,blendEquation:T.AddEquation,toneMapped:false,...b,vertexShader:VS,fragmentShader:'varying vec2 q;varying vec2 W;flat varying vec4 F;flat varying vec2 M;uniform sampler2D tL;float sq(float x){return x*x;}\n'+FO.slice(FO.indexOf('/* la planta'),FO.indexOf('/* terrones'))+fs}));
 const mH=mezcla(`void main(){vec2 n4=texture2D(tL,W*2.1+F.w*7.).rg-.47,n5=texture2D(tL,W*.55+F.w*3.).rg-.47;float D=F.z,az=fract(F.w),ag=floor(F.w)*.1,co,R,li=1.;
 if(F.x<.5){vec2 k=planta(vec2(q.x*(.047/F.y),q.y*(.135/M.x)),n4.x*.015+n5.x*.012);co=smoothstep(.007,-.012,k.x);/* el barro sube por los lados, y más por la puntera, que es por donde empuja */R=D*(k.y+n4.y*.5)*co-D*.36*exp(-sq((k.x-.019)/.018))*(.35+1.1*smoothstep(-.13,.14,q.y)*az+n5.y*1.6)*(1.-co);}
 else if(F.x<1.5){float t=q.y/M.x;vec2 u=q;u.x+=.022*sin(q.y*7.+az*9.);float k=length(vec2(u.x,max(abs(u.y)-M.x,0.)))-F.y+n5.x*.05+n4.x*.02;co=smoothstep(.008,-.014,k);/* rayado a lo largo, y al final, el montón que ha empujado */R=D*(.75+.35*t+.22*(texture2D(tL,vec2(u.x*3.4,q.y*.45+az*5.)).r-.47)*2.6)*co-(D*.45+D*.9*smoothstep(.35,1.05,t))*exp(-sq((k-.020)/.020))*(1.-co)*(1.+n4.y*2.);}
 else if(F.x<2.5){float l=length(q/vec2(F.y,M.x))+n5.x*.75+n4.x*.25;co=smoothstep(1.02,.62,l);R=D*co*(.8+n5.y*1.6)-D*.75*min(1.,.15+ag*2.)*exp(-sq((l-1.10)/.15))*(1.+n4.y*2.5);R+=D*co*(n4.y*.9+n4.x*.5);co*=mix(.96,.72,min(1.,ag*2.));}
 else{float a=atan(q.x,q.y),l=length(q)/F.y+.35*sin(a*2.+az*9.)*.5+.20*sin(a*5.+az*31.)+n4.x*.5;co=smoothstep(1.,.62,l);R=-D*co*(.75+n4.y*1.5);li=0.;}
 gl_FragColor=vec4(R,co*li,co*ag*li,co);}`,{blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}),
 // sangre: una gota con su corona de salpicaduras, tendida hacia donde iba
 mS=mezcla(`void main(){float az=fract(F.w);vec2 n=texture2D(tL,W*3.1+az*5.).rg-.47;vec2 u=q/vec2(F.y,M.x);float l=length(u)+n.x*1.1,a=atan(u.x,u.y);float s=smoothstep(1.02,.55,l);s=max(s,smoothstep(.60,.70,texture2D(tL,W*7.+az*3.).g)*smoothstep(1.5,.9,length(u)));gl_FragColor=vec4(0.,0.,0.,s*F.z);}`,{blendSrc:T.ZeroFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor});
 const e=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),o=new T.Mesh(g,mH);o.frustumCulled=false;e.add(o);
 const tanda=(L,m)=>{while(L.length){const n=min(NQ,L.length/8|0);for(let i=0;i<n;i++){aE.array.set(L.slice(i*8,i*8+4),i*4);aF.array.set(L.slice(i*8+4,i*8+8),i*4)}L.splice(0,n*8);g.instanceCount=n;aE.needsUpdate=aF.needsUpdate=true;o.material=m;r.render(e,cam)}},
  estampa=()=>{if(!CO.length&&!SA.length)return;const a=r.getRenderTarget(),ac=r.autoClear;r.autoClear=false;r.setRenderTarget(rt);tanda(CO,mH);tanda(SA,mS);r.setRenderTarget(a);r.autoClear=ac};
 const cabe=(x,z,m=.3)=>abs(x-CP[0])<ZP-m&&abs(z-CP[1])<ZP-m,rn=Math.random,mete=(x,z,l,g,q,a,d,ag=0,az=rn())=>{if(cabe(x,z,l+.1))CO.push(x,z,l,g,q,a,d,min(.98,az)+Math.round(ag*10))},
  pisa=(x,z,g,f=1,ag=1,az)=>mete(x,z,.135,g,0,.047,.036*cl(f,.5,1.4),ag,az),
  /** de a a b, arrastrando un pie */surco=(x0,z0,x1,z1,a=.045,d=.032,ag=.9)=>{const l=hypot(x1-x0,z1-z0);if(l>.02)mete((x0+x1)/2,(z0+z1)/2,l/2,atan2(x1-x0,z1-z0),1,a,d,ag)},
  cuerpo=(x,z,l,a,g,d=.024,ag=.95)=>mete(x,z,l,g,2,a,d,ag),terron=(x,z,t)=>mete(x,z,t,rn()*6,3,t,t*.8),
  sangre=(x,z,t,k=.6,g=rn()*6,la=1)=>{if(cabe(x,z,t*la+.1))SA.push(x,z,t*la,g,0,t,k,rn()*.98)};
 {const a=r.getRenderTarget(),c=new T.Color(),al=r.getClearAlpha();r.getClearColor(c);r.setRenderTarget(rt);r.setClearColor(0,0);r.clear(true,false,false);r.setClearColor(c,al);r.setRenderTarget(a)}
 {/* aquí ya se ha peleado: gente que cruzó andando, corros donde se plantaron dos, resbalones y terrones. Primero lo viejo, más liso y menos hondo */const az=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(7321),R=(a,b)=>a+(b-a)*az();
  for(let i=0;i<17;i++){let x=CP[0]+R(-6,6),z=CP[1]+R(-6,6),g=R(0,6.28),l=az()<.5;const v=R(.52,.78),n=5+az()*7|0,h=R(.55,.95);for(let k=0;k<n;k++){g+=R(-.16,.16);x+=sin(g)*v;z+=cos(g)*v;l=!l;const q=l?.10:-.10;pisa(x+cos(g)*q,z-sin(g)*q,g+(l?.1:-.1),h,R(0,.8),az());if(az()<.10)surco(x,z,x+sin(g+.2)*R(.2,.4),z+cos(g+.2)*R(.2,.4),.05,.026,.6)}}
  for(let i=0;i<11;i++){const x=i<5?R(-1.2,2.4):CP[0]+R(-5,5),z=i<5?R(-3.4,1.6):CP[1]+R(-5,5),g=R(0,6.28);for(let k=0;k<8;k++){const a=R(0,6.28),d=R(.1,.95),X=x+cos(a)*d,Z=z+sin(a)*d,q=az()<.5?g+R(-.5,.5):g+PI+R(-.5,.5);if(az()<.22)surco(X,Z,X+sin(q)*R(.18,.5),Z+cos(q)*R(.18,.5),R(.042,.06),R(.022,.034),R(.3,1));else pisa(X,Z,q,R(.7,1.15),R(.2,1),az())}for(let k=0;k<9;k++){const a=R(0,6.28),d=R(.3,1.1);terron(x+cos(a)*d,z+sin(a)*d,R(.012,.030))}}
  cuerpo(-1.7,-2.6,.55,.26,.7,.032);cuerpo(3.2,.4,.5,.24,2.2,.03)}estampa();
 // ---------- el material ----------
 const COM=TUERCE+CUESTA+`uniform sampler2D tM,tA,tZ,tP;uniform float t;
#define AG ${f4(AGUA)}
/* el agua de la orilla va y viene */float marea(float z,float x){float m=smoothstep(-20.,-25.,z);return AG+m*(.020+.020*sin(t*.62+x*.11)+.012*sin(t*.97-x*.23+1.));}`,
 un={tA:{value:tA},tO:{value:tO},tG:{value:tG},tZ:{value:tZ},tP:{value:rt.texture}};
 const material=(W,NF)=>tira_(sueltos({...W,...un,fogColor:{value:new T.Color()},fogDensity:{value:0}},new T.ShaderMaterial({fog:true,defines:{AIRE_PROPIO:1},vertexShader:`#include <common>
#include <fog_pars_vertex>
${COM}uniform vec4 oj;varying vec3 w;void main(){float u=position.x,v=position.y,k=log(110./oj.w+1.),e=exp(v*k),R=oj.w*(e-1.),an=oj.z+u;vec2 P=oj.xy+vec2(sin(an),cos(an))*R;
 float se=max(R*.018,oj.w*k*e*.0065);vec2 pq=(P-${v2(CP)})/${2*ZP}.+.5;vec4 q=vec4(0.);if(all(lessThan(abs(pq-.5),vec2(.495))))q=textureLod(tP,pq,0.);
 float m=textureLod(tM,P/${2*ZM}.+.5,max(0.,log2(se/${f4(2*ZM/NM)}))).r-cuesta(P.y),ma=marea(P.y,P.x),za=textureLod(tZ,P/${2*ZM}.+.5,0.).r*(1.-.75*smoothstep(.07,0.,m-AG));
 float h=m+.018*za+(textureLod(tA,tuerce(P)/${f4(LA)},max(0.,log2(se/${f4(LA/1024)}))).b-.5)*${f4(HA)}*za*(1.-.85*min(q.g,1.))*smoothstep(.9,.25,se)-q.r;
 w=vec3(P.x,max(h,ma-.003),P.y);vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`#include <common>
#include <fog_pars_fragment>
${COM}uniform sampler2D tCie,tL,tO,tG;uniform highp sampler2DShadow tSh;uniform mat4 mSh;uniform vec3 L,cS,cH,cR;uniform float kS;uniform vec4 fg[${NF}],go[6],fu[2];uniform vec3 fc[${NF}];uniform int nF;uniform float nv;varying vec3 w;
${PANO}${DEBG}
float ggx(vec3 N,vec3 V,vec3 S,float ro,float f0){vec3 H=normalize(V+S);float a=ro*ro,a2=a*a,nh=max(dot(N,H),0.),nl=max(dot(N,S),0.),nv=max(dot(N,V),.02),d=nh*nh*(a2-1.)+1.,k=a*.5;float F=f0+(1.-f0)*pow(1.-max(dot(V,H),0.),5.);return a2/(3.1416*d*d)*F*nl/(4.*mix(nl,1.,k)*mix(nv,1.,k)+1e-3);}
float sombra(vec3 p){vec4 c=mSh*vec4(p,1.);if(any(lessThan(c.xy,vec2(.002)))||any(greaterThan(c.xy,vec2(.998)))||c.z>1.)return 1.;float f=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,s=0.,ns=nv>1.5?5.:3.;for(float i=0.;i<ns;i++){float a=i*2.4+f,q=sqrt((i+.5)/ns);s+=texture(tSh,vec3(c.xy+vec2(cos(a),sin(a)*2.)*q*vec2(.0019,.0019),c.z-.0012));}return s/ns;}
void main(){vec2 P=w.xz;vec3 V=cameraPosition-w;float ds=length(V);V/=ds;
 vec4 m=texture2D(tM,P/${2*ZM}.+.5),z=texture2D(tZ,P/${2*ZM}.+.5),a=texture2D(tA,tuerce(P)/${f4(LA)}),g_=debg(texture2D(tG,vec2(${f4(cg)}*P.x-${f4(sg)}*P.y,${f4(sg)}*P.x+${f4(cg)}*P.y)/${f4(LG)}));a.rg=(a.rg*2.-1.)*${f4(PA)};
 m.r-=cuesta(P.y);float ma=marea(P.y,P.x),mar=smoothstep(-21.,-26.,P.y),ba=m.r-AG;
 // ---- lo que ha dejado cada pie: hondo, liso, agua y sangre; la pendiente sale de mirar un poco hacia el sol y un poco de lado
 vec4 q=vec4(0.);vec2 sq_=vec2(0.);float sp=1.;vec2 pq=(P-${v2(CP)})/${2*ZP}.+.5;if(ds<16.&&all(lessThan(abs(pq-.5),vec2(.495)))){q=textureLod(tP,pq,0.);const float E=.0150;const vec2 l=${v2(LAD)}/${2*ZP}.,la=vec2(-l.y,l.x);
  float h1=textureLod(tP,pq+l*E,0.).r,h2=textureLod(tP,pq+la*E,0.).r,h3=textureLod(tP,pq+l*.055,0.).r,k=smoothstep(16.,7.,ds);sq_=(${v2(LAD)}*(q.r-h1)+vec2(${f4(-LAD[1])},${f4(LAD[0])})*(q.r-h2))/E*k;sp=1.-k*.85*smoothstep(-.05,.35,max((q.r-h1)/E-.25,(q.r-h3)/.055-.10));}
 // ---- qué suelo es: pisado o arena con ondas. Cerca del agua el limo lo alisa todo
 float li=min(q.g,1.),oi=smoothstep(.07,0.,ba),pi=z.r,za=pi*(1.-.75*oi)*(1.-.85*li),ar=1.-pi;
 vec4 o=vec4(0.,0.,.4,0.);if(ar>.02){o=texture2D(tO,(P+vec2(0.,.4*sin(P.x*.31)))/${f4(LO)});o.rg=(o.rg*2.-1.)*${f4(PO)};}
 float de=smoothstep(7.,1.2,ds),kg=mix(.20,.62,pi)*(1.-.20*li)*(1.-.6*oi)*(.35+.65*de);
 vec2 gs=vec2(${f4(cg)}*g_.r+${f4(sg)}*g_.g,-${f4(sg)}*g_.r+${f4(cg)}*g_.g);
 vec2 s=m.gb*1.2+a.rg*za+o.rg*ar*(1.-.6*oi)*(1.-li)+gs*kg*.42+sq_;
 float h=m.r+.018*pi*(1.-.75*oi)+(a.b-.5)*${f4(HA)}*za+(o.b-.4)*.05*ar*(1.-.5*oi)+(g_.b-.4)*.008*kg-q.r;
 // ---- agua: la del charco, la que se queda en las pisadas hondas y la película que moja lo bajo
 float an=max(.0045,fwidth(h)*.8),ag=smoothstep(ma+an,ma-an,h);
 float lv=.10+.27*z.g*(1.-li),af=max(.022,fwidth(a.b)),ho=pi*smoothstep(lv+af,lv-af,a.b+(g_.b-.4)*.05);
 float hp=smoothstep(.0215,.0265,q.r+(g_.b-.4)*.004)*smoothstep(.25,.55,q.b);ho=max(ho*(1.-li),hp)*smoothstep(14.,8.,ds+6.*(1.-hp))*(1.-ag);
 float cr=smoothstep(.10,-.01,h-ma),mo=clamp(max(max(cr,z.g*.9*smoothstep(.75,.25,mix(o.b,a.b,pi))),li*.72)+ho*.4,0.,1.);
 float fi=(1.-ho)*(1.-ag)*clamp(max(smoothstep(.045,.004,h-ma),ar*smoothstep(.35,.85,z.g)*(1.-.55*smoothstep(.42,.58,o.b))),0.,1.)*(1.-.5*pi);
 float hu=max(ag,ho),so=mix(1.,a.a,min(1.,za*1.3))*sp*m.a;
 // hombres: sombra lejana, pie oscuro y reflejo
 float pie=1.,fs=1.;for(int i=0;i<nF;i++){vec2 d=fg[i].xy-P;float r2=dot(d,d);pie*=1.-.62*exp(-r2*7.);if(fg[i].w<0.){float k=dot(d,L.xz)/dot(L.xz,L.xz),l=abs(d.x*L.z-d.y*L.x)/length(L.xz);if(k>0.)fs*=1.-.85*smoothstep(-fg[i].w*1.25,-fg[i].w*.5,l)*smoothstep(fg[i].z,fg[i].z*.8,k*L.y);}}
 float sh=min(fs,sombra(w+vec3(0.,.012,0.)));
 vec3 N=normalize(vec3(-s.x,1.,-s.y));
 // ---- barro y arena ----
 float cav=mix(smoothstep(.10,.62,a.b),.55+.45*smoothstep(.3,.5,o.b),ar);cav=mix(cav,.75,li)*(.55+.45*smoothstep(.15,.5,g_.b))*(1.-.45*smoothstep(.004,.034,q.r));
 vec3 al=mix(mix(vec3(.082,.062,.044),vec3(.150,.114,.078),z.b),mix(vec3(.150,.122,.090),vec3(.235,.188,.134),z.b),ar);
 al*=.62+.55*mix(a.b,.62,li)+.35*g_.b;al=mix(al,al*vec3(1.42,1.34,1.20),smoothstep(.58,.80,a.b)*za*(1.-mo));
 /* lo que trae el mar: hebras oscuras, chinas y conchas molidas */if(z.a>.01){float ni=max(0.,log2(ds*1.4));al=mix(al,vec3(.030,.026,.014),.85*z.a*smoothstep(.30,.62,g_.b*.6+textureLod(tL,P*.9,ni).r*.55));}al=mix(al,mix(vec3(.10,.095,.09),vec3(.46,.42,.35),fract(g_.a*7.+z.b*3.)),smoothstep(.12,.30,g_.a)*(.04+.96*z.a)*(1.-li)*(1.-.5*mo));
 al*=mix(1.,.50,mo);
 float sg=smoothstep(.10,.55,q.a+(g_.b-.4)*.25-.05*li);al=mix(al,mix(vec3(.060,.0065,.0050),vec3(.036,.0050,.0040),min(1.,q.a*.6)),sg*.90);
 vec3 col=al*(cS*.3183*so*sh*max(dot(N,L),0.)+mix(cR,cH,.5+.5*N.y)*.3183*(.38+.62*cav)*pie*(.7+.3*m.a));
 /* con el sol a la espalda, el barro áspero no enseña sus sombras y se ve más claro y más cálido */col+=al*cS*(.3183*.20)*so*sh*pow(max(dot(V,L)*.5+.5,0.),3.);
 float ro=mix(mix(.62,.50,ar),.27,max(mo,sg*.8))+.16*(g_.b-.4)*de,nv=max(dot(N,V),0.);
 /* lo que la normal cambia dentro de un punto de pantalla es brillo ancho, no chispas: así no titila al mover la cabeza */{vec3 dx=dFdx(N),dy=dFdy(N);ro=min(.85,sqrt(sqrt(min(1.,ro*ro*ro*ro+min(.22,.55*(dot(dx,dx)+dot(dy,dy)))))));}
 col+=cS*ggx(N,V,L,ro,.034)*so*sh*(.6+.7*mo);
 for(int i=0;i<2;i++){vec3 d=vec3(fu[i].x,m.r+.7,fu[i].y)-w;float l2=dot(d,d);col+=(al*.3183*max(dot(N,d)/sqrt(l2),0.)+ggx(N,V,d/sqrt(l2),ro,.034))*vec3(1.,.42,.12)*fu[i].z*26./(1.+l2);}
 {vec3 R=reflect(-V,N);R.y=abs(R.y)*.9+.06;float F=.03+.62*pow(1.-nv,5.)*(1.-ro*.6);col+=textureLod(tCie,pano(normalize(R)),4.6).rgb*F*cav*pie*mix(.35,1.,mo)*mix(.55,1.,sh*so);}
 // ---- agua y película: un espejo, encima de lo que haya debajo ----
 float es=max(hu,fi*.85);
 if(es>.004){vec2 r1=texture2D(tL,P*.55+vec2(t*.011,-t*.007)).ba,r2=texture2D(tL,P*1.37+vec2(-t*.016,t*.012)).ba;float hon=clamp((ma-h)*26.,0.,1.)*ag;vec2 rz=(r1*.55+r2*.45)*mix(.022,.20,mar)*(.30+.70*max(hon,mar));
  for(int i=0;i<6;i++){float T_=t-go[i].z;if(T_<2.2){vec2 d=P-go[i].xy;float l=length(d),x=l-T_*.62;rz+=d/(l+.01)*sin(x*42.)*exp(-x*x*90.)*go[i].w*.16*(1.-T_/2.2)*ag;}}
  vec3 Na=normalize(vec3(-rz.x,1.,-rz.y)+vec3(-s.x,0.,-s.y)*(1.-hu)*.42),Ra=reflect(-V,Na);Ra.y=abs(Ra.y)+.004;vec3 ce=textureLod(tCie,pano(Ra),mix(3.4,mix(1.2,2.6,mar),hu)).rgb;
  float vis=1.;for(int i=0;i<nF;i++){vec2 d=fg[i].xy-P;float rr=dot(Ra.xz,Ra.xz),k=dot(d,Ra.xz)/rr,l=abs(d.x*Ra.z-d.y*Ra.x)/sqrt(rr),y=k*Ra.y/fg[i].z,an_=abs(fg[i].w);if(k<0.||y>1.02)continue;float bl=.045+.15*y+.10*(1.-hu),p1=1.-smoothstep(.055,.055+bl,abs(l-an_*.55*(1.-y*1.2))),p2=1.-smoothstep(an_*(.8-.35*smoothstep(.62,.80,y)),an_*(.8-.35*smoothstep(.62,.80,y))+bl*1.3,l),p3=1.-smoothstep(.085,.085+bl*.6,l),cu=mix(mix(p1,p2,smoothstep(.34,.46,y)),p3,smoothstep(.79,.84,y))*smoothstep(1.02,.96,y)*.93;ce=mix(ce,fc[i]*(y<.42?.6:1.),cu);vis*=1.-cu;}
  for(int i=0;i<2;i++){vec2 d=fu[i].xy-P;float rr=dot(Ra.xz,Ra.xz),k=dot(d,Ra.xz)/rr,l=abs(d.x*Ra.z-d.y*Ra.x)/sqrt(rr),y=k*Ra.y/2.1;if(k>0.&&y<1.)ce=mix(ce,vec3(2.3,.75,.12)*fu[i].z,(1.-smoothstep(.2,.95,l/(1.-y*.75)))*(1.-y));}
  float Fa=.02+.98*pow(1.-max(dot(Na,V),0.),5.);Fa*=1.-.60*mar;/* el mar rizado no es un espejo: a ras de vista devuelve la mitad, y por eso se distingue del cielo */vec3 tu=mix(mix(vec3(.118,.094,.069),vec3(.075,.105,.105),mar),vec3(.070,.012,.009),sg*.7);
  vec3 fo=mix(col,mix(col*.75,tu*(mix(cR,cH,.9)*.3183)*pie,.45+.55*hon)*exp(-hon*vec3(1.1,1.5,2.1)),hu);
  col=mix(fo,ce,Fa*es)+min(cS*ggx(Na,V,L,mix(.24,mix(.085,.20,mar),hu),.02)*sh*m.a*vis*es,vec3(9.));
  // la orilla: encaje de espuma en el borde y hebras que se quedan flotando
  if(mar>.01){float n=texture2D(tL,P*vec2(.23,.6)+vec2(t*.01,t*.02)).r,n2=texture2D(tL,P*vec2(.9,1.7)-t*.015).g,bo=ma-h;float f=smoothstep(.030,.004,abs(bo-.010))*1.2+smoothstep(.50,.60,n)*smoothstep(.40,.56,n2)*smoothstep(.0,.05,bo)*.8;col=mix(col,cS*.115*sh+cH*.26,clamp(f*mar*smoothstep(.36,.52,n2*.6+n*.45),0.,.92));}}
 gl_FragColor=vec4(mix(col,niebla(vFogW),espesor(vFogW)*(1.-.55*mar)),1.);// mar adentro no hay humo: si no, el agua no se distinguía del aire
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})));
 // ---------- los pies de verdad ----------
 const PS=new Map(),VE=new Map(),v=[0,0,0];let jx,jz,jq=null;
 /** hombres: los de lid-rival.js. Cada pie que se posa deja su planta; el que se arrastra por el suelo, un surco. J, tú: al apartarte, resbalas */
 const rastro=(L,Y,dt)=>{for(const R of L){const s=R.s;let M=PS.get(R);if(!M)PS.set(R,M={L:{},R:{}});if(!R.vis||!s?.X||!R.D?.PI_){M.L.x=M.R.x=undefined;continue}const K=R.talla||1;for(const l of['L','R']){const p=M[l],j=J['foot.'+l],g0=R.D.PI_[l].g0||0;qrot(v,0,s.G,j*4,sin(g0),0,cos(g0));const h=hypot(v[0],v[2])||1,fx=v[0]/h,fz=v[2]/h,x=s.X[j*3]*K+s.x+fx*.055,z=s.X[j*3+2]*K+s.z+fz*.055,y=s.X[j*3+1]*K+s.ys-S.alt(x,z);
    if(p.x===undefined||hypot(x-p.x,z-p.z)>.7){p.x=p.mx=p.sx=x;p.z=p.mz=p.sz=z;p.v=9;p.on=false;continue}
    const w=hypot(x-p.x,z-p.z)/max(dt,1e-3);p.v=(p.v??9)+(w-(p.v??9))*min(1,dt*30);p.x=x;p.z=z;const bajo=y<.125&&v[1]>-.75&&v[1]<.5;
    if(!bajo){p.on=false;p.sx=x;p.sz=z;continue}
    if(!p.on){if(p.v<.45){p.on=true;/* moverse un palmo en el sitio no estampa otra: salían como costillas */if(!p.ya||hypot(x-p.mx,z-p.mz)>.16){const c=(floor(x*6)+400)*1000+floor(z*6)+400,n=VE.get(c)||0;VE.set(c,n+1);/* donde ya se ha pisado mucho, una de cada tres: si no, se borran unas a otras */if(n<3||n%3===0)pisa(x,z,atan2(fx,fz),1);p.mx=x;p.mz=z;p.ya=true}p.sx=x;p.sz=z}}
    else if(hypot(x-p.sx,z-p.sz)>.12){/* ya estaba en el suelo y se ha movido: surco */surco(p.sx,p.sz,x,z,.044,.026);p.sx=x;p.sz=z;p.mx=x;p.mz=z}}
   }
  // tú: al apartarte de un salto los pies arrastran barro
  if(Y){const q=Y.ac?.n==='quita';if(q&&!jq)jq=[Y.x,Y.z];else if(!q&&jq){const l=hypot(Y.x-jq[0],Y.z-jq[1]);if(l>.25){const c=(Y.x-jq[0])/l,d=(Y.z-jq[1])/l;for(const k of[-.13,.14])surco(jq[0]+d*k+c*l*.35,jq[1]-c*k+d*l*.35,Y.x+d*k,Y.z-c*k,.05,.034)}jq=null}}};
 const S={un,material,pisa,surco,cuerpo,terron,sangre,estampa,rastro,relieve,zonaEn,cuesta,rt,alt:()=>0};return S}

/** tres filas de olas que llegan, se levantan, rompen y se deshacen en la orilla: un dibujo. De lejos y tan de lado, una espuma pintada en el suelo no se veía */
export function olas({sueltos,tira_,W,AGUA}){const NX=72,NY=7,NO=4,P=[],I=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){P.push(i/NX*2-1,j/NY,0);if(i<NX&&j<NY){const a=j*(NX+1)+i;I.push(a,a+1,a+NX+1,a+1,a+NX+2,a+NX+1)}}
 const g=tira_(new T.InstancedBufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.setAttribute('aO',new T.InstancedBufferAttribute(new Float32Array([0,1,2,3].map(i=>i/NO)),1));g.instanceCount=NO;
 const m=tira_(sueltos({tL:W.tL,cS:W.cS,cH:W.cH,fogColor:{value:new T.Color()},fogDensity:{value:0}},new T.ShaderMaterial({fog:true,side:2,defines:{AIRE_PROPIO:1},vertexShader:`#include <common>
#include <fog_pars_vertex>
attribute float aO;uniform float t;varying vec4 k;varying vec3 vN;varying vec2 xz;float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*12.99)*4375.85),fract(sin((i+1.)*12.99)*4375.85),f);}
void main(){float v=position.y,c=t*.052+aO,ks=floor(c),f=c-ks,x=position.x*78.,se=aO*31.+mod(ks,97.)*7.;float lo=n1(x*.055+se)*.65+n1(x*.17+se*1.7)*.35,f2=clamp(f+(lo-.5)*.10,0.,1.);
 float z0=mix(-58.,-24.6,1.-pow(1.-f2,1.35))+(lo-.5)*3.4,H=.80*smoothstep(.0,.42,f)*(1.-smoothstep(.52,.93,f2))*(.35+.95*lo)+.035;float ro=smoothstep(.40,.60,f2+(lo-.5)*.25);/* 0 entera, 1 rota */
 /* corte de la ola: lomo tendido detrás, cresta, y el frente de pie */float q=v,y=q<.62?pow(q/.62,2.2):1.-smoothstep(.62,1.,q),z=q<.62?mix(-3.4,-.12,q/.62):mix(-.12,.42+.5*ro,(q-.62)/.38);y*=smoothstep(1.,.86,abs(position.x));
 vec3 p=vec3(x,${f4(AGUA)}-.02+y*H,z0+z*(.5+.8*H));k=vec4(q,ro,f2,y);xz=vec2(x,z0+z);float dz=q<.62?-H*1.1*q/.62:H*2.6*(1.-ro*.5);vN=normalize(vec3((n1(x*.8+se)-.5)*.5,1.,dz));vec4 mvPosition=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`#include <common>
#include <fog_pars_fragment>
uniform sampler2D tL,tCie;uniform vec3 L,cS,cH;uniform float t;varying vec4 k;varying vec3 vN;varying vec2 xz;${PANO}
void main(){float n=texture2D(tL,vec2(xz.x*.10,k.x*.5-t*.09+k.z)).r,n2=texture2D(tL,vec2(xz.x*.37,k.x*1.1-t*.16)).g;vec3 V=normalize(-vFogW),N=normalize(vN+vec3(n-.47,0.,n2-.47)*.8);vec3 R=reflect(-V,N);R.y=abs(R.y);
 float F=.03+.97*pow(1.-max(dot(N,V),0.),5.);vec3 c=mix(vec3(.052,.066,.058)*(cH*.32)+vec3(.10,.13,.085)*cS*.10*smoothstep(.55,1.,k.w),textureLod(tCie,pano(normalize(R)),3.).rgb,F*.42);
 float e=max(k.y*smoothstep(.20,.62,k.x+ (n-.47)*1.2),smoothstep(.60,.70,k.x)*smoothstep(.95,.80,k.x)*smoothstep(.22,.40,k.z));e*=smoothstep(.26,.50,n*.5+n2*.55);e*=1.-.75*smoothstep(.86,1.,k.z);
 c=mix(c,cS*.150+cH*.30,clamp(e*1.25,0.,1.));if(k.w<.02)discard;gl_FragColor=vec4(mix(c,niebla(vFogW),espesor(vFogW)*.50),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})));
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=1;o.name='olas';return o}
