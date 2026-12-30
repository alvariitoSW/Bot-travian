// El campo de la lid: marea baja al alba. Barro de tres escalas, charcos que devuelven el cielo, niebla a ras de suelo, un barco roto y dos fuegos. Es un «sitio» para crea({sitio}) de motor.js. Contrato en DISENO-LID.md.
//   const M=await crea({canvas,lee,ancho,alto,sitio:campo({calidad:1})});  cada cuadro: M.dibuja(dt,foco)
//   M.alt(x,z) suelo · M.AGUA · M.hondo(x,z) · M.pisa(x,z,f,g) huella (f 1 un paso, 2 o más un cuerpo; g rumbo) · M.ambiente(k) · M.figura(i,x,z,alto,ancho,color,sombra) reflejo y pie de cada hombre
// Todo se pinta al cargar con fórmulas: el mapa del sitio (60 × 60 m), una losa de barro pisado que se usa a dos tamaños y el cielo. El sol no se mueve, así que la sombra de cada grumo va ya pintada en las losas.
import * as T from 'three';import {usa,cl,ss,lp} from './terreno.js';import {losa,PANO} from './texturas.js';
const V=T.Vector3,{sin,cos,abs,hypot,PI,min,max,exp,sqrt,floor,round}=Math;
export const AGUA=-.045;
const ZM=30,NM=768,LB=2.7,LC=.66,HB=.155,ZP=12,NP=640,NF=16;
const SOL=new V(.23,.215,-1).normalize(),TAN=SOL.y/hypot(SOL.x,SOL.z),LAD=[SOL.x/hypot(SOL.x,SOL.z),SOL.z/hypot(SOL.x,SOL.z)],f4=x=>x.toFixed(4),v2=a=>`vec2(${a.map(f4)})`,v3=a=>`vec3(${a.map(f4)})`;
// charcos: x, z, medio ancho, medio fondo, giro, hondo. En la línea del sol, para que el sol se vea en ellos
const CH=[[.95,-3.7,1.25,.62,.2,.8],[-.5,-6.4,2.3,.95,-.1,1],[2.9,-8.6,2.6,1.0,.15,1],[-5.2,-4.6,1.7,.8,.3,.9],[-6.8,-10.2,3.4,1.3,.05,1],[2.2,-13,4.4,1.3,-.06,1],[-3,-17.5,5.6,1.5,.08,1],[8.8,-17.5,4.4,1.5,-.12,1],[7.2,-6.2,1.9,.7,-.3,.9],[-2.7,-2.1,.75,.42,.5,.7],[3.6,-1.4,.9,.5,-.4,.7],[-12.5,-14,3.6,1.4,.1,1],[14.5,-11,3.4,1.2,0,1],[1.8,3.4,1.5,.8,.7,.8],[-4.4,4.4,2.2,1.1,-.5,.9],[6.5,7.5,2.8,1.4,.4,1],[3.8,-23,7.5,1.7,0,1],[-13,-24,5.5,1.6,.1,1],[-10,2,2.4,1.3,.9,1],[12,1,2.6,1.2,-.8,1]];
// la losa de barro va en ocho bits: pendiente entre −PE y PE, altura y sol. DEB la devuelve a sus medidas
const PE=4.5,DEB=`vec4 deb(vec4 q){return vec4((q.rg*2.-1.)*${f4(PE)},q.ba);}\n`;
const TROZOS=`vec2 h2(vec2 i,float pe,float s){i=mod(i,pe)+s;return fract(sin(vec2(dot(i,vec2(127.1,311.7)),dot(i,vec2(269.5,183.3))))*43758.5453);}
// pisadas: huecos alargados con el barro empujado a un lado
float pisadas(vec2 u,float pe,float s){vec2 p=u*pe,i=floor(p),f=p-i;float h=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=h2(i+g,pe,s),q=h2(i+g,pe,s+31.);vec2 d=f-g-.5-(r-.5)*.9;float a=q.x*6.2832;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;d.x*=1.+.35*sin(d.y*5.+q.y*6.);float e=length(d/vec2(.24+.10*q.y,.50+.14*r.x));float hu=1.-smoothstep(.55,1.,e),bo=exp(-pow((e-1.13)/.20,2.))*(.55+.75*smoothstep(-.4,.6,d.y));h+=(bo*.62-hu*.72)*(.45+.75*r.y);}return h;}
float crestas(vec2 u,float pe,float s){float h=0.,a=.5;for(int i=0;i<4;i++){float n=1.-abs(2.*pn(u*pe,pe,s)-1.);h+=a*n*n;pe*=2.;s+=13.;a*=.52;}return h;}
float p3(vec2 u,float pe,float s){return pn(u*pe,pe,s)*.54+pn(u*pe*2.,pe*2.,s+17.)*.27+pn(u*pe*4.,pe*4.,s+34.)*.135;}
float grava(vec2 u,float pe,float s){vec2 p=u*pe,i=floor(p),f=p-i;float h=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=h2(i+g,pe,s),q=h2(i+g,pe,s+33.);if(q.x>.16)continue;vec2 d=g+r-f;d.x*=.7+q.y*.7;h=max(h,sqrt(max(0.,1.-dot(d,d)/(.05+.09*q.y))));}return h;}
// terrones: trozos sueltos, cada uno con su alto y su inclinación, con grieta honda entre ellos
float terron(vec2 u,float pe,float s){vec2 p=u*pe,i=floor(p),f=p-i;float a=9.,b=9.;vec2 id=vec2(0.),da=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=h2(i+g,pe,s);vec2 d=g+r-f;float q=dot(d,d);if(q<a){b=a;a=q;id=i+g;da=d;}else b=min(b,q);}vec2 r=h2(id,pe,s+57.);float k=sqrt(b)-sqrt(a);return smoothstep(0.,.16+.30*r.x,k)*(.35+.65*r.y)+dot(da,h2(id,pe,s+91.)-.5)*.9*smoothstep(0.,.2,k);}`;
// la losa de barro: altura, y luego pendiente, altura y sol que le llega
const barroH=p=>p(TROZOS+`void main(){vec2 u=uu;vec2 w=vec2(p3(u,6.,5.),p3(u,6.,55.))-.5;vec2 k=u+w*.055;
 vec2 k2=u+w*.03+vec2(pn(u*24.,24.,9.),pn(u*24.,24.,29.))*.016+vec2(pn(u*70.,70.,19.),pn(u*70.,70.,39.))*.004;float ma=smoothstep(.36,.60,p3(u,5.,91.));
 float h=.47+pisadas(k,6.,2.)*.08+pisadas(k+.31,10.,17.)*.13+pisadas(k+.77,16.,43.)*.13+(crestas(k2,17.,7.)-.45)*.17;
 h+=(terron(k2,24.,3.)-.45)*.27*(.35+.65*ma)+(terron(k2,43.,13.)-.45)*.14*(1.-.35*ma)+(terron(k2,110.,23.)-.45)*.045+grava(u,44.,8.)*.085+(pn(u*160.,160.,61.)-.5)*.044+(pn(u*330.,330.,7.)-.5)*.034;
 gl_FragColor=vec4(h,0.,0.,1.);}`,1024,1024,{mip:false,wy:T.RepeatWrapping});
const barro=(p,tH)=>p(`uniform sampler2D tH;float H(vec2 u){return textureLod(tH,u,0.).r;}
void main(){const float E=1./1024.,K=${f4(HB/LB)};float h=H(uu);vec2 s=vec2(H(uu+vec2(E,0.))-H(uu-vec2(E,0.)),H(uu+vec2(0.,E))-H(uu-vec2(0.,E)))/(2.*E)*K;
 float o=1.;for(int i=1;i<=30;i++){float d=float(i)*float(i)*.00016+float(i)*.0008;float g=(H(uu+${v2(LAD)}*d)-h)*K-d*${f4(TAN)};o=min(o,1.-smoothstep(-.02,.06,g/d));}
 gl_FragColor=vec4(clamp(s/${f4(PE)},-1.,1.)*.5+.5,h,o);}`,1024,1024,{un:{tH:{value:tH}},wy:T.RepeatWrapping,tipo:T.UnsignedByteType});
// el mapa del sitio: montones, regueros de la bajada y charcos
const mapaH=p=>p(TROZOS+`uniform vec4 cA[${CH.length}],cB[${CH.length}];void main(){vec2 P=(uu*2.-1.)*${f4(ZM)};vec2 W=P+vec2(qf(P*.42+3.)-.5,qf(P*.42+47.)-.5)*2.1+vec2(qf(P*1.9+13.)-.5,qf(P*1.9+27.)-.5)*.5;
 float h=.046+(qf(W*.17+3.)-.5)*.19+(qf(W*.75+9.)-.5)*.10+(qf(W*2.1+19.)-.5)*.05;float g=qf(vec2(W.x*.30+7.,W.y*.075));h-=.075*smoothstep(.075,.0,abs(g-.47))*smoothstep(4.,12.,length(P));
 float ro_=(qf(P*1.15+71.)-.5)*1.0+(qf(P*3.1+5.)-.5)*.5;float c=0.;for(int i=0;i<${CH.length};i++){vec2 d=W-cA[i].xy;d=mat2(cB[i].x,-cB[i].y,cB[i].y,cB[i].x)*d;c=max(c,cB[i].z*(1.-smoothstep(.50,1.30,length(d/cA[i].zw)+ro_)));}
 h=mix(h,-.105+(qf(P*2.3+31.)-.5)*.13,c*.86);h+=smoothstep(2.2,.6,length(P))*.02;h-=smoothstep(26.,30.,-P.y)*.10;
 h+=pisadas(W/9.,19.,3.)*.026*(1.-c*.6);gl_FragColor=vec4(h,0.,0.,1.);}`,NM,NM,{un:{cA:{value:CH.map(c=>new T.Vector4(c[0],c[1],c[2],c[3]))},cB:{value:CH.map(c=>new T.Vector4(cos(c[4]),sin(c[4]),c[5],0))}},mip:false,wx:T.MirroredRepeatWrapping,wy:T.MirroredRepeatWrapping});
const mapa=(p,tH)=>p(`uniform sampler2D tH;float H(vec2 u){return textureLod(tH,u,0.).r;}
void main(){const float E=1./${NM}.,D=${f4(2*ZM)};float h=H(uu);vec2 s=vec2(H(uu+vec2(E,0.))-H(uu-vec2(E,0.)),H(uu+vec2(0.,E))-H(uu-vec2(0.,E)))/(2.*E*D);
 float o=1.;for(int i=1;i<=28;i++){float d=float(i)*.05+float(i)*float(i)*.004;float g=max(H(uu+${v2(LAD)}*d/D),${f4(AGUA)})-max(h,${f4(AGUA)})-d*${f4(TAN)};o=min(o,1.-smoothstep(-.05,.05,g/d));}
 gl_FragColor=vec4(h,s,o);}`,NM,NM,{un:{tH:{value:tH}},wx:T.MirroredRepeatWrapping,wy:T.MirroredRepeatWrapping});
// el cielo: capa de nubes con su propia sombra, claros azules lejos del sol y el sol detrás de un velo
const VIENTO=`uniform vec4 nB,nS,nD;vec3 niebla(vec3 d){d=normalize(d);float s=max(dot(normalize(d.xz+1e-5),nD.xy),0.);vec3 c=mix(nB.rgb,nS.rgb,pow(s,nS.w)*nD.z);return c*(1.+.10*smoothstep(0.,.25,d.y)-.22*smoothstep(0.,.35,-d.y));}`;
const cielo=(p,un)=>p(VIENTO+`uniform vec3 L;float f3(vec3 p){return vn(p)*.60+vn(p*2.03+1.7)*.37;}
void main(){vec3 d;{float a=(uu.x*2.-1.)*3.14159265,b=(uu.y*1.05-.05)*1.5707963;d=vec3(cos(a)*cos(b),sin(b),sin(a)*cos(b));}
 float mu=max(dot(d,L),0.),y=max(d.y,0.);vec2 q=d.xz/(y+.13);vec2 hs=normalize(L.xz);
 float lado=dot(normalize(d.xz+1e-5),hs),cu=.10*smoothstep(-.6,.9,lado)+.09*smoothstep(.75,.1,y)*smoothstep(.2,1.,lado)-.05*smoothstep(.45,.9,y);
 vec2 wa=vec2(f3(vec3(q*.7,3.)),f3(vec3(q*.7+9.,5.)))-.5,q1=q*vec2(.62,1.15)+wa*1.5;vec3 q3_=vec3(q1,1.3);float n=vn(q3_)*.5+vn(q3_*2.03+1.7)*.25+vn(q3_*4.12+5.2)*.13+vn(q3_*8.4+12.)*.085,D=smoothstep(.43,.64,n+cu),D2=smoothstep(.38,.86,f3(vec3(q1+hs*.20,1.3))+cu);
 vec3 az=mix(vec3(.56,.64,.72),vec3(.13,.27,.55),smoothstep(0.,.62,y));
 vec3 luz=mix(vec3(1.18,1.00,.86),vec3(1.95,1.52,1.10),pow(mu,3.)),som=mix(vec3(.54,.51,.525),vec3(.86,.70,.58),pow(mu,4.));
 vec3 nb=mix(luz,som,clamp(1.05*(1.-exp(-1.5*D2*D))+(f3(vec3(q1*2.3+wa*2.,7.))-.5)*1.5+(n-.5)*.7-.04,0.,1.));
 vec3 c=mix(az,nb,D*.96);c+=vec3(1.,.74,.46)*(pow(mu,9.)*.24+pow(mu,60.)*.55)*(1.-.55*D2)+vec3(1.,.90,.74)*pow(mu,420.)*2.2;
 c=mix(c,niebla(d)*(1.+.25*pow(mu,20.)),1.-smoothstep(-.01,.17,d.y));
 {float an=atan(d.x*hs.y-d.z*hs.x,dot(d.xz,hs)),aa=abs(an);vec2 ci=vec2(cos(an),sin(an))*3.;float cr1=qf(ci*1.6+vec2(7.,2.)),cr2=qf(ci*1.1+vec2(1.,9.)),fi=qf(ci*9.+4.)-.5,ar=qf(ci*34.)-.5;
  float h2_=(.010+.165*smoothstep(.30,.80,cr2)*smoothstep(.62,1.5,aa+.35*step(0.,an)))+fi*.016+ar*.006,h1_=(.115*smoothstep(.36,.74,cr1))*smoothstep(1.0,2.0,aa+.22*step(0.,-an))+fi*.022+ar*.012;
  vec3 nb_=niebla(vec3(d.x,.02,d.z));float ba=smoothstep(.0,.075,d.y);c=mix(c,nb_*mix(1.,.80,ba),smoothstep(h2_+.003,h2_-.003,d.y)*step(.004,h2_)*smoothstep(.55,.8,aa));c=mix(c,nb_*mix(1.,.60,ba)*vec3(.98,.99,1.),smoothstep(h1_+.003,h1_-.003,d.y)*smoothstep(.95,1.2,aa));}
 gl_FragColor=vec4(c,1.);}`,1664,416,{un,mip:false});
// la misma imagen en la mitad de sitio: tres colores en 32 bits
const encoge=(r,t,w,h)=>{const q=new T.WebGLRenderTarget(w,h,{type:T.UnsignedInt101111Type,format:T.RGBFormat,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping}),m=new T.ShaderMaterial({uniforms:{a:{value:t}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D a;void main(){gl_FragColor=vec4(texelFetch(a,ivec2(gl_FragCoord.xy),0).rgb,1.);}',depthTest:false,toneMapped:false}),g=new T.PlaneGeometry(2,2),o=new T.Mesh(g,m),s=new T.Scene(),a=r.getRenderTarget();o.frustumCulled=false;s.add(o);r.setRenderTarget(q);r.render(s,new T.OrthographicCamera(-1,1,1,-1,0,1));r.setRenderTarget(a);t.renderTarget.dispose();g.dispose();m.dispose();return q.texture};
export const campo=(o={})=>Object.assign(async C=>{const{avisa=()=>{}}=C;const{r,gl,e,cam,U,prep,sueltos,pintor:p,sol,clave,hemi}=C,cal=o.calidad??1,basura=[],tira_=x=>{basura.push(x);return x};
 // ---- luz y aire ----
 U.L.value.copy(SOL);U.nB.value.set(.64,.585,.545,.040);U.nS.value.set(1.42,1.12,.84,1.9);U.nD.value.set(LAD[0],LAD[1],.96,0);e.fog.density=.0165;
 // la niebla de todos: la de lejos y otra pegada al suelo. Se devuelve como estaba al tirar el sitio
 const K_=T.ShaderChunk,antes=[K_.fog_pars_fragment,K_.fog_fragment,K_.tonemapping_fragment];
 const AIRE=`float espesor(vec3 v){float l=length(v),a=exp(-max(cameraPosition.y,0.)*1.05),b=exp(-max(cameraPosition.y+v.y,0.)*1.05),dy=v.y*1.05,m=abs(dy)>.03?(a-b)/dy:(a+b)*.5;float q=fogDensity*l;return 1.-exp(-q*q-nB.w*m*max(l-7.,0.));}`;
 K_.fog_pars_fragment='#ifdef USE_FOG\n varying float vFogDepth;varying vec3 vFogW;uniform float fogDensity;'+VIENTO+AIRE+'\n#endif';/* antes del revelado, no después: así da lo mismo pintar a pantalla que a un lienzo */K_.fog_fragment='';K_.tonemapping_fragment='#ifdef USE_FOG\n#ifndef AIRE_PROPIO\n gl_FragColor.rgb=mix(gl_FragColor.rgb,niebla(vFogW),espesor(vFogW));\n#endif\n#endif\n'+antes[2];
 const tC=U.tCie.value=encoge(r,cielo(p,{L:U.L,nB:U.nB,nS:U.nS,nD:U.nD}),1664,416),tL=losa(p),h1=barroH(p),tB=barro(p,h1),h2=mapaH(p),tM=mapa(p,h2);tM.anisotropy=C.aniso;tB.anisotropy=min(4,r.capabilities.getMaxAnisotropy());[tC,tL,tB,tM].forEach(tira_);avisa(.7);
 // el suelo que se pisa sale del mismo mapa que se dibuja
 const alto=new Float32Array(NM*NM);{const b=new Uint16Array(NM*NM*4);r.readRenderTargetPixels(h2.renderTarget,0,0,NM,NM,b);const h=T.DataUtils.fromHalfFloat;for(let i=0;i<alto.length;i++)alto[i]=h(b[i*4])}const gra=new Float32Array(512*512);{const b=new Uint16Array(1024*1024*4);r.readRenderTargetPixels(h1.renderTarget,0,0,1024,1024,b);const h=T.DataUtils.fromHalfFloat;for(let j=0;j<512;j++)for(let i=0;i<512;i++)gra[j*512+i]=h(b[(j*2048+i*2)*4])}h1.renderTarget.dispose();h2.renderTarget.dispose();
 const mapaEn=(x,z)=>{const q=v=>{v=(v/(2*ZM)+.5);v=abs(((v%2)+2)%2);if(v>1)v=2-v;return cl(v*NM-.5,0,NM-1.001)},u=q(x),w=q(z),i=u|0,j=w|0,a=u-i,b=w-j,k=j*NM+i;return(alto[k]*(1-a)+alto[k+1]*a)*(1-b)+(alto[k+NM]*(1-a)+alto[k+NM+1]*a)*b};
 const alt=(x,z)=>mapaEn(x,z)-ss(33,60,-z)*.9;usa(alt);
 /** el suelo con sus grumos: para dejar cosas encima */
 const loz=(u,v)=>{u=(u-floor(u))*512;v=(v-floor(v))*512;return gra[(v|0)%512*512+(u|0)%512]},fino=(x,z)=>alt(x,z)+(loz(x/LB,z/LB)-.5)*HB*lp(.65,1.3,ss(.3,.7,loz(x/17.3+.6,z/17.3+.6)));
 // ---- huellas: se estampan en un lienzo de 24 × 24 m ----
 const rtP=new T.WebGLRenderTarget(NP,NP,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});basura.push({dispose:()=>rtP.dispose()});
 const nada=new T.DepthTexture(1,1,T.UnsignedIntType);nada.compareFunction=T.LessEqualCompare;nada.needsUpdate=true;tira_(nada);
 const W={tL:{value:tL},tB:{value:tB},tM:{value:tM},tP:{value:rtP.texture},tSh:{value:nada},mSh:{value:sol.shadow.matrix},oj:{value:new T.Vector4(0,0,PI,.4)},cS:{value:new T.Color()},cH:{value:new T.Color()},cR:{value:new T.Color()},kS:{value:1},nv:{value:2},
  fg:{value:Array.from({length:NF},()=>new T.Vector4(0,0,0,0))},fc:{value:Array.from({length:NF},()=>new V())},nF:{value:0},go:{value:Array.from({length:6},()=>new T.Vector4(0,0,-99,0))},fu:{value:[new T.Vector4(),new T.Vector4()]}};
 // ---- domo ----
 const domo=new T.Mesh(tira_(new T.SphereGeometry(60,32,16)),tira_(sueltos({kS:W.kS,tL:W.tL},new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',fragmentShader:'#include <common>\nvarying vec3 vD;uniform sampler2D tCie,tL;uniform vec3 L;uniform float kS,t;'+PANO+`void main(){vec3 d=normalize(vD);vec3 c=textureLod(tCie,pano(d),0.).rgb;float mu=dot(d,L);float ve=texture2D(tL,(d.xz/(d.y+.2))*.21+t*.0016).r;c+=vec3(1.,.93,.78)*(smoothstep(.99935,.99962,mu)*4.2*(.35+.65*kS)+pow(max(mu,0.),900.)*1.6)*smoothstep(.95,.35,ve)*kS;c*=.96+.10*ve;gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}))));domo.frustumCulled=false;domo.renderOrder=2;e.add(domo);
 // ---- suelo: abanico que sigue a la cámara, más tupido delante y cerca ----
 const COM=`uniform sampler2D tM,tB,tP;uniform float t;
#define AG ${f4(AGUA)}
float cuesta(float z){return smoothstep(33.,60.,-z)*.9;}`;
 const mS=tira_(sueltos({...W,fogColor:{value:new T.Color()},fogDensity:{value:0}},new T.ShaderMaterial({fog:true,vertexShader:`#include <common>
#include <fog_pars_vertex>
${COM}uniform vec4 oj;varying vec3 w;varying float vAm;void main(){float u=position.x,v=position.y,k=log(110./oj.w+1.),e=exp(v*k),R=oj.w*(e-1.),an=oj.z+u;vec2 P=oj.xy+vec2(sin(an),cos(an))*R;
 float se=max(R*.018,oj.w*k*e*.0065),lo=log2(se/${f4(LB/1024)}),am=mix(.65,1.3,smoothstep(.3,.7,textureLod(tB,P/17.3+.6,3.).b)),li=3.*smoothstep(3.7,1.8,length(vec2(R,cameraPosition.y)));vAm=am;
 vec2 pq=P/${2*ZP}.+.5;vec4 q=vec4(0.);if(all(lessThan(abs(pq-.5),vec2(.49))))q=textureLod(tP,pq,0.);am*=1.-.78*min(q.a,1.);
 float h=textureLod(tM,P/${2*ZM}.+.5,max(0.,log2(se/${f4(2*ZM/NM)}))).r-cuesta(P.y)+(textureLod(tB,P/${f4(LB)},max(li,lo)).b-.5)*${f4(HB)}*am*smoothstep(.9,.25,se)+(textureLod(tB,P/${f4(LC)}+vec2(.37,.11),max(li,lo+2.1)).b-.5)*${f4(HB*LC/LB)}*.8*smoothstep(.12,.03,se);h-=q.r;
 w=vec3(P.x,max(h,AG-.003),P.y);vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`#include <common>
#include <fog_pars_fragment>
${COM}uniform sampler2D tCie,tL;uniform highp sampler2DShadow tSh;uniform mat4 mSh;uniform vec3 L,cS,cH,cR;uniform float kS;uniform vec4 fg[${NF}],go[6],fu[2];uniform vec3 fc[${NF}];uniform int nF;uniform float nv;varying vec3 w;varying float vAm;
${PANO}${DEB}
float ggx(vec3 N,vec3 V,vec3 S,float ro,float f0){vec3 H=normalize(V+S);float a=ro*ro,a2=a*a,nh=max(dot(N,H),0.),nl=max(dot(N,S),0.),nv=max(dot(N,V),.02),d=nh*nh*(a2-1.)+1.,k=a*.5;float F=f0+(1.-f0)*pow(1.-max(dot(V,H),0.),5.);return a2/(3.1416*d*d)*F*nl/(4.*mix(nl,1.,k)*mix(nv,1.,k)+1e-3);}
float sombra(vec3 p){vec4 c=mSh*vec4(p,1.);if(any(lessThan(c.xy,vec2(.002)))||any(greaterThan(c.xy,vec2(.998)))||c.z>1.)return 1.;float f=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,s=0.,ns=nv>1.5?5.:3.;for(float i=0.;i<ns;i++){float a=i*2.4+f,q=sqrt((i+.5)/ns);s+=texture(tSh,vec3(c.xy+vec2(cos(a),sin(a)*2.)*q*vec2(.0019,.0019),c.z-.0012));}return s/ns;}
void main(){vec2 P=w.xz;vec3 V=cameraPosition-w;float ds=length(V);V/=ds;
 // de cerca el barro es blando: se leen las reducciones, que redondean los cantos, y el agua se queda en lo hondo de cada grumo
 float ce=smoothstep(3.7,1.8,ds);
 vec4 m=texture2D(tM,P/${2*ZM}.+.5),a=deb(texture2D(tB,P/${f4(LB)},ce*3.2)),b=deb(texture2D(tB,P/${f4(LC)}+vec2(.37,.11),ce*2.6)),q=vec4(0.);vec2 pq=P/${2*ZP}.+.5;if(all(lessThan(abs(pq-.5),vec2(.49))))q=texture2D(tP,pq);
 m.r-=cuesta(P.y);float am=vAm*(1.-.78*min(q.a,1.)),h=m.r+(a.b-.5)*${f4(HB)}*am+(b.b-.5)*${f4(HB*LC/LB*.8)}-q.r;vec2 s=m.gb+a.rg*am*(1.-.2*ce)+b.rg*mix(1.2,.38,smoothstep(1.2,4.5,ds))*(1.-.45*min(q.a,1.))-q.gb;
 float gr_=.5;if(nv>.5&&ds<2.6){vec4 d=deb(texture2D(tB,P/.143+vec2(.13,.71),1.));float k=smoothstep(2.6,.7,ds);s+=d.rg*k*.40;h+=(d.b-.5)*.004*k;gr_=mix(.5,d.b,k);}
 float an=max(.0035,fwidth(h)*.7),ag=smoothstep(AG+an,AG-an,h),mo=smoothstep(AG+.085,AG+.004,h),mar=smoothstep(-34.,-40.,P.y);
 float hu=a.b*.62+b.b*.38-q.r*4.,ni=.385+.17*(texture2D(tL,P*.31).g-.45)*2.-.5*clamp(m.r-.02,0.,.2),pe=.86*ce*smoothstep(ni+.026,ni-.034,hu);ag=max(ag,pe);mo=max(mo,ce*.8*smoothstep(ni+.13,ni+.01,hu));
 float so=mix(1.,a.a,min(1.,.35+am*.6))*mix(1.,b.a,.75)*m.a;
 // hombres: sombra lejana, pie oscuro y reflejo
 float pie=1.,fs=1.;for(int i=0;i<nF;i++){vec2 d=fg[i].xy-P;float r2=dot(d,d);pie*=1.-.62*exp(-r2*7.);if(fg[i].w<0.){float k=dot(d,L.xz)/dot(L.xz,L.xz),l=abs(d.x*L.z-d.y*L.x)/length(L.xz);if(k>0.)fs*=1.-.85*smoothstep(-fg[i].w*1.25,-fg[i].w*.5,l)*smoothstep(fg[i].z,fg[i].z*.8,k*L.y);}}
 float sh=min(fs,sombra(w+vec3(0.,.012,0.)));
 vec3 N=normalize(vec3(-s.x,1.,-s.y));
 // ---- barro ----
 float cav=smoothstep(.22,.66,a.b)*(.45+.55*smoothstep(.2,.7,b.b)),to=smoothstep(.36,.62,texture2D(tL,P*.043).g);
 vec3 al=mix(vec3(.105,.082,.060),vec3(.190,.148,.102),to)*(.50+.55*a.b+.35*b.b)*(.7+.6*gr_);al=mix(al,al*vec3(1.25,1.18,1.02),smoothstep(.55,.85,a.b)*(1.-mo)*(1.-.8*ce));al*=1.-.25*ce;al*=mix(1.,.55,mo)*(1.-.35*min(q.a,1.));
 vec3 col=al*(cS*.3183*so*sh*max(dot(N,L),0.)+mix(cR,cH,.5+.5*N.y)*.3183*(.42+.58*cav)*pie*(.7+.3*m.a));
 float ro=mix(mix(.66,.50,to),.30,mo)+.22*(b.b-.5)+.25*(gr_-.5)-.14*min(q.a,1.)+.12*smoothstep(4.,20.,ds)-.14*ce,nv=max(dot(N,V),0.);
 col+=cS*ggx(N,V,L,ro,.034)*so*sh*(.75+.5*mo)*mix(1.,smoothstep(.12,.55,b.b*.6+gr_*.4),smoothstep(6.,2.,ds));
 for(int i=0;i<2;i++){vec3 d=vec3(fu[i].x,m.r+.7,fu[i].y)-w;float l2=dot(d,d);col+=(al*.3183*max(dot(N,d)/sqrt(l2),0.)+ggx(N,V,d/sqrt(l2),ro,.034))*vec3(1.,.42,.12)*fu[i].z*26./(1.+l2);}
 vec3 R=reflect(-V,N);R.y=abs(R.y)*.9+.06;float F=.03+.60*pow(1.-nv,5.)*(1.-ro*.6);col+=textureLod(tCie,pano(normalize(R)),4.6).rgb*F*cav*pie*mix(.35,.95,mo)*mix(.55,1.,sh*so);
 // ---- agua ----
 if(ag>.001){vec2 r1=texture2D(tL,P*.55+vec2(t*.011,-t*.007)).ba,r2=texture2D(tL,P*1.37+vec2(-t*.016,t*.012)).ba;float hon=clamp(max(AG-h,(ni-hu)*.10*ce)*26.,0.,1.);vec2 rz=(r1*.55+r2*.45)*mix(.020,.16,mar)*(.35+.65*hon);
  for(int i=0;i<6;i++){float T_=t-go[i].z;if(T_<2.2){vec2 d=P-go[i].xy;float l=length(d),x=l-T_*.62;rz+=d/(l+.01)*sin(x*42.)*exp(-x*x*90.)*go[i].w*.16*(1.-T_/2.2);}}
  vec3 Na=normalize(vec3(-rz.x,1.,-rz.y)),Ra=reflect(-V,Na);Ra.y=abs(Ra.y)+.004;vec3 ce=textureLod(tCie,pano(Ra),mix(1.2,2.6,mar)).rgb;ce*=1.;
  float vis=1.;for(int i=0;i<nF;i++){vec2 d=fg[i].xy-P;float rr=dot(Ra.xz,Ra.xz),k=dot(d,Ra.xz)/rr,l=abs(d.x*Ra.z-d.y*Ra.x)/sqrt(rr),y=k*Ra.y/fg[i].z,an_=abs(fg[i].w);if(k<0.||y>1.02)continue;float bl=.045+.15*y,p1=1.-smoothstep(.055,.055+bl,abs(l-an_*.55*(1.-y*1.2))),p2=1.-smoothstep(an_*(.8-.35*smoothstep(.62,.80,y)),an_*(.8-.35*smoothstep(.62,.80,y))+bl*1.3,l),p3=1.-smoothstep(.085,.085+bl*.6,l),cu=mix(mix(p1,p2,smoothstep(.34,.46,y)),p3,smoothstep(.79,.84,y))*smoothstep(1.02,.96,y)*.93;ce=mix(ce,fc[i]*(y<.42?.6:1.),cu);vis*=1.-cu;}
  for(int i=0;i<2;i++){vec2 d=fu[i].xy-P;float rr=dot(Ra.xz,Ra.xz),k=dot(d,Ra.xz)/rr,l=abs(d.x*Ra.z-d.y*Ra.x)/sqrt(rr),y=k*Ra.y/2.1;if(k>0.&&y<1.)ce=mix(ce,vec3(2.3,.75,.12)*fu[i].z,(1.-smoothstep(.2,.95,l/(1.-y*.75)))*(1.-y));}
  float Fa=.02+.015*pe+(.98-.015*pe)*pow(1.-max(dot(Na,V),0.),5.);vec3 fo=mix(al,vec3(.118,.094,.069),.6*pe)*(mix(cR,cH,.9)*.3183*(1.+.4*pe))*exp(-hon*vec3(1.1,1.5,2.1))*pie;
  vec3 A=mix(fo,ce,Fa)+min(cS*ggx(Na,V,L,mix(.085,.20,mar),.02)*sh*m.a*vis,vec3(9.));
  // espuma en la orilla del mar
  if(mar>.01){float z=-P.y-40.+3.*texture2D(tL,vec2(P.x*.011,.3)).r*2.,n=texture2D(tL,P*vec2(.21,.5)+t*.012).r;float f=0.;for(int i=0;i<3;i++){float q0=fract(t*.045+float(i)/3.),z0=mix(9.,-1.,q0)+float(i)*2.*0.;f+=smoothstep(1.0,.0,abs(z-z0-n*1.6))*smoothstep(0.,.2,q0)*(1.-q0*.6);}A=mix(A,vec3(.62,.60,.57),clamp(f*smoothstep(.40,.62,n)*1.3,0.,.85));}
  col=mix(col,A,ag);}
 gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})));
 const nu=2*round(61*sqrt(cal)),DA=1.08/round(nu*.38),nv=round(124*sqrt(cal)),gS=tira_(new T.BufferGeometry());{const P=new Float32Array((nu+1)*(nv+1)*3),I=[],nd=round(nu*.38);/* columnas iguales delante (a ±62°), y las que quedan, repartidas detrás */for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){P.set([(q=>{const a=abs(q);return Math.sign(q)*(a<=nd?a*DA:nd*DA+(PI-nd*DA)*(a-nd)/(nu/2-nd))})(i-nu/2),j/nv,0],(j*(nu+1)+i)*3);if(i<nu&&j<nv){const a=j*(nu+1)+i,b=a+nu+1;I.push(a,a+1,b,b,a+1,b+1)}}gS.setAttribute('position',new T.BufferAttribute(P,3));gS.setIndex(I)}mS.side=2;
 const suelo=new T.Mesh(gS,mS);suelo.frustumCulled=false;suelo.renderOrder=1;e.add(suelo);
 // ---- entorno: los metales devuelven este cielo y este barro ----
 {const pm=new T.PMREMGenerator(r),es=new T.Scene(),g=new T.SphereGeometry(20,48,24),m=new T.ShaderMaterial({side:T.BackSide,uniforms:{tCie:{value:tC}},vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 vD;uniform sampler2D tCie;'+PANO+'void main(){vec3 d=normalize(vD);vec3 c=min(textureLod(tCie,pano(vec3(d.x,max(d.y,.0),d.z)),1.).rgb,vec3(4.));c=mix(c,vec3(.075,.062,.050),smoothstep(-.005,-.16,d.y));gl_FragColor=vec4(c,1.);}'});es.add(new T.Mesh(g,m));const rt=pm.fromScene(es,.0,.1,60,{size:128});e.environment=rt.texture;basura.push(rt);g.dispose();m.dispose();pm.dispose()}
 // ---- lo que ha dejado el mar ----
 const FU=[[-8.6,-20.5],[15.5,-30]],azar=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(40961),az=(a,b)=>a+(b-a)*azar(),elige=a=>a[floor(azar()*a.length)];
 // cajón de triángulos. aK: brusquedad, metal, de qué es (0 madera, 1 piedra y concha, 2 bronce, 3 alga, 4 barro cocido, 5 pintura sobre madera, 6 lona), alto sobre el barro · aG: a lo largo y a lo ancho, en metros
 const cajon=()=>{const P=[],N=[],C_=[],K=[],G=[],I=[];const o={P,I,pon(p,n,c,k,g){P.push(p.x,p.y,p.z);N.push(n.x,n.y,n.z);C_.push(...c);K.push(k[0],k[1],k[2],k[3]??p.y-fino(p.x,p.z));G.push(...g);return P.length/3-1},
  /** rejilla nu × nv: f(u,v,p,n?) deja el punto en p; las normales salen solas */
  malla(nu,nv,f,c,k,g=(u,v)=>[u,v],{cierra=false,dos=false}={}){const Q=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=new V();f(i/nu,j/nv,p);Q.push(p)}const a=new V(),b=new V(),n=new V(),at=(i,j)=>Q[max(0,min(nv,j))*(nu+1)+(cierra?((i%nu)+nu)%nu:max(0,min(nu,i)))],ini=P.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){a.subVectors(at(i+1,j),at(i-1,j));b.subVectors(at(i,j+1),at(i,j-1));n.crossVectors(b,a).normalize();if(!isFinite(n.x)||n.lengthSq()<.5)n.set(0,1,0);o.pon(at(i,j),n,typeof c==='function'?c(i/nu,j/nv):c,k,g(i/nu,j/nv));if(i<nu&&j<nv){const q=ini+j*(nu+1)+i;I.push(q,q+1,q+nu+1,q+1,q+nu+2,q+nu+1)}}},
  tubo(L,r_,n,c,k,{tapa=true}={}){const q=L.map(p=>new V(...p)),T_=q.map((p,i)=>new V().subVectors(q[min(q.length-1,i+1)],q[max(0,i-1)]).normalize()),u=new V(abs(T_[0].y)>.9?1:0,abs(T_[0].y)>.9?0:1,0),w=new V(),F=[];let s_=0;const ac=q.map((p,i)=>(s_+=i?p.distanceTo(q[i-1]):0));q.forEach((p,i)=>{u.addScaledVector(T_[i],-u.dot(T_[i])).normalize();w.crossVectors(T_[i],u);F.push([u.clone(),w.clone()])});const R_=typeof r_==='function'?r_:()=>r_;
   o.malla(n,q.length-1,(a,b,p)=>{const i=round(b*(q.length-1)),t=a*2*PI,R=R_(b,t);p.copy(q[i]).addScaledVector(F[i][0],cos(t)*R).addScaledVector(F[i][1],sin(t)*R)},c,k,(a,b)=>[ac[round(b*(q.length-1))],a*2*PI*R_(b,0)],{cierra:true})},
  /** tabla rota: de a a b, ancha, gruesa, con los cabos astillados */
  tabla(a,b,an,gr,c,rol=0,S=6){const A=new V(...a),B=new V(...b),d=new V().subVectors(B,A),L=d.length();d.normalize();const u=new V(0,1,0).addScaledVector(d,-d.y).normalize(),w=new V().crossVectors(d,u);u.applyAxisAngle(d,rol);w.applyAxisAngle(d,rol);const se=azar()*50;const pt=(t,s,h,p)=>{const q=(t-.5)*2,ro=.10*max(0,abs(q)-.72)/.28*(.4+abs(sin(se+s*7.1+q)*1.6));p.copy(A).addScaledVector(d,L*(t-(q>0?1:-1)*ro)+0).addScaledVector(w,s*an*.5*(1-.12*max(0,abs(q)-.8)/.2)).addScaledVector(u,h*gr*.5+sin(t*3+se)*.012*L)};
   const an4=[[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]];an4.forEach(([s0,h0,s1,h1],q)=>{const ns=q%2||S<3?1:4;o.malla(ns,S,(x,y,p)=>pt(y,lp(s0,s1,x),lp(h0,h1,x),p),c,[.72,0,0],(x,y)=>[y*L+se,(q%2?x*gr:x*an)+q*.7])});for(const t of[0,1])o.malla(S<3?1:4,1,(x,y,p)=>pt(t,lp(-1,1,t?1-x:x),lp(-1,1,y),p),c.map(v=>v*1.2),[.85,0,0],(x,y)=>[x*an,y*gr])},
  /** copia de una pieza ya hecha, movida con m4 */
  copia(g,m4,c,k,filtra){const Pp=g.attributes.position,Nn=g.attributes.normal,Cc=g.attributes.color,Uu=g.attributes.uv,I0=g.index.array,ma=new Map(),v=new V(),n=new V(),nm=new T.Matrix3().getNormalMatrix(m4);for(let i=0;i<I0.length;i+=3){if(filtra&&!filtra(I0[i]))continue;for(let j=0;j<3;j++){const q=I0[i+j];let t=ma.get(q);if(t===undefined){v.fromBufferAttribute(Pp,q).applyMatrix4(m4);n.fromBufferAttribute(Nn,q).applyMatrix3(nm).normalize();const l=Cc?(Cc.getX(q)+Cc.getY(q)+Cc.getZ(q))/3:1;ma.set(q,t=o.pon(v,n,c.map(x=>x*l),k,[Uu?Uu.getX(q)*1.:v.x,Uu?Uu.getY(q)*1.:v.z]))}I.push(t)}}},
  geo(){const a=new V(),b=new V(),c=new V();for(let i=0;i<I.length;i+=3){const[p,q,r_]=[I[i]*3,I[i+1]*3,I[i+2]*3];a.set(P[q]-P[p],P[q+1]-P[p+1],P[q+2]-P[p+2]);b.set(P[r_]-P[p],P[r_+1]-P[p+1],P[r_+2]-P[p+2]);c.crossVectors(a,b);if(c.x*(N[p]+N[q]+N[r_])+c.y*(N[p+1]+N[q+1]+N[r_+1])+c.z*(N[p+2]+N[q+2]+N[r_+2])<0){const k=I[i+1];I[i+1]=I[i+2];I[i+2]=k}}const g=tira_(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C_,3));g.setAttribute('aK',new T.Float32BufferAttribute(K,4));g.setAttribute('aG',new T.Float32BufferAttribute(G,2));g.setIndex(I);return g}};return o};
 const MA=[[.115,.088,.062],[.085,.066,.050],[.15,.120,.088],[.062,.048,.037]],me=cajon(),al=cajon(),le=cajon(),lejos=(x,z,q)=>hypot(x,z)>q;
 // algas: matas de cintas mojadas
 const mata=(x,z,n,R)=>{const g0=az(0,2*PI);for(let i=0;i<n;i++){let a=g0+(azar()<.5?PI:0)+az(-.5,.5),px=x+cos(g0+PI/2)*az(-R,R)*.5+az(-R,R)*.35,pz=z+sin(g0+PI/2)*az(-R,R)*.5+az(-R,R)*.35;const L=az(.4,1.1)*R*1.7+.10,S=6,an=az(.005,.015),pu=[],f0=az(0,6),fq=az(1.2,3.2);for(let k=0;k<=S;k++){a+=sin(f0+k*fq)*.55;pu.push([px,max(lp(alt(px,pz)+.022,fino(px,pz)+.006,.45),AGUA)+.010*azar()*(i/n),pz,a]);px+=cos(a)*L/S;pz+=sin(a)*L/S}const c=elige([[.040,.036,.014],[.026,.027,.014],[.058,.040,.017],[.045,.047,.020]]),se=azar()*9;me.malla(2,S,(u,v,p)=>{const q=pu[round(v*S)],w=(u-.5)*2*an*(1-.7*v*v)*(1+.45*sin(v*23+se));p.set(q[0]-sin(q[3])*w,q[1]+(abs(u-.5)<.1?.003:0),q[2]+cos(q[3])*w)},c,[.55,0,3],(u,v)=>[v*L,u*an*2])}};
 for(const[x,z,n,R]of[[1.6,-1.9,7,.30],[-1.4,-3.1,9,.42],[3.1,-3.0,8,.36],[-3.3,-5.4,10,.55],[4.9,-7.3,10,.6],[.4,-5.1,6,.3],[-6.4,-7.6,10,.7],[1.2,-9.9,10,.6],[7.6,-10.6,9,.7],[-1.9,1.5,7,.34],[2.4,1.7,7,.32],[-5.3,.3,8,.5],[5.7,.5,8,.5],[-2.9,-11.4,8,.7],[4.6,3.9,7,.5],[-.7,4.6,7,.5]])mata(x,z,round(n*1.5*cal),R);
 // guijarros, conchas, astillas y tiestos, sueltos y en regueros
 const ico=new T.IcosahedronGeometry(1,1);{/* juntar puntos: normales suaves */const p=ico.attributes.position,u=new Map(),P=[],I=[];for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>round(v*1e3)).join();if(!u.has(k)){u.set(k,P.length/3);P.push(p.getX(i),p.getY(i),p.getZ(i))}I.push(u.get(k))}ico.setAttribute('position',new T.Float32BufferAttribute(P,3));ico.setAttribute('normal',new T.Float32BufferAttribute(P,3));ico.deleteAttribute('uv');ico.setIndex(I)}
 const m4=new T.Matrix4(),q4=new T.Quaternion(),eu=new T.Euler(),es=new V(),ps=new V(),pone=(x,y,z,rx,ry,rz,sx,sy=sx,sz=sx)=>m4.compose(ps.set(x,y,z),q4.setFromEuler(eu.set(rx,ry,rz,'YXZ')),es.set(sx,sy,sz)),sitio=()=>{const a=az(0,2*PI),R=.7+13*azar()**1.35;return[sin(a)*R,-1.5+cos(a)*R]},octa=new T.OctahedronGeometry(1,0);{const p=octa.attributes.position;octa.setAttribute('normal',p.clone());octa.deleteAttribute('uv');octa.setIndex([...Array(p.count).keys()])}
 for(let i=0;i<150*cal;i++){const[x,z]=sitio(),R=az(.007,.024)*(azar()<.12?2.1:1),c=elige([[.13,.12,.11],[.22,.20,.175],[.09,.085,.08],[.28,.25,.21],[.17,.12,.09]]);me.copia(R>.026?ico:octa,pone(x,fino(x,z)+R*.15,z,az(0,6),az(0,6),0,R*az(.8,1.4),R*az(.5,.8),R),c,[.38,0,1])}
 for(let i=0;i<70*cal;i++){const[x,z]=sitio(),R=az(.010,.026),a=az(0,6),t=az(-.5,.5),y=fino(x,z)+.006;/* concha: abanico combado */me.malla(4,1,(u,v,p)=>{const b=(u-.5)*2.5,q=v*R*(1+.06*cos(u*31));p.set(x+cos(a+b)*q,y+(1-v*v)*R*.42+t*q*sin(b)*.5,z+sin(a+b)*q)},elige([[.62,.57,.49],[.50,.42,.34],[.70,.66,.60],[.30,.27,.27]]),[.36,0,1],(u,v)=>[u*R*3,v*R])}
 for(let i=0;i<190*cal;i++){const[x,z]=sitio(),L=az(.04,.26),a=az(0,PI),g=az(.0012,.0035),d=az(-.12,.12),x2=x+cos(a)*L,z2=z+sin(a)*L,y1=max(fino(x,z),AGUA)+.006,y2=max(fino(x2,z2),AGUA)+.006+max(0,d)*L;/* paja y astillas */me.malla(3,1,(u,v,p)=>{const b=u*2*PI;p.set(lp(x,x2,v)-sin(a)*cos(b)*g,lp(y1,y2,v)+sin(b)*g,lp(z,z2,v)+cos(a)*cos(b)*g)},elige([[.20,.155,.09],[.15,.115,.07],[.09,.07,.048],[.27,.215,.135]]),[.7,0,0],(u,v)=>[v*L,u*.01],{cierra:true})}
 const anf=(u,v,R,H)=>{const y=v,pf=[[0,.03],[.05,.10],[.18,.52],[.38,.88],[.55,1],[.68,.93],[.77,.52],[.80,.36],[.93,.31],[.96,.42],[1,.40]];let i=1;while(i<pf.length-1&&pf[i][0]<y)i++;const a=pf[i-1],b=pf[i];return lp(a[1],b[1],ss(0,1,(y-a[0])/(b[0]-a[0])))*R},COC=[[.215,.112,.068],[.25,.150,.095],[.18,.095,.060]];
 const tiesto=(x,z,R,c)=>{const a=az(0,6),u0=az(0,1),v0=az(.3,.6),du=az(.08,.17),dv=az(.10,.22),q=new T.Quaternion().setFromEuler(new T.Euler(az(-.5,.5)+(azar()<.5?PI/2:-PI/2),a,az(-.4,.4))),c0=new V(cos((u0+du/2)*2*PI)*R,0,sin((u0+du/2)*2*PI)*R),y=fino(x,z)+.015;const f=(s)=>(u,v,p)=>{const k=1-.45*abs(u-.5)*2*(v>.5?1:.3)*0,b=(u0+du*(.5+(u-.5)*(1-.6*v*azar()*0)))*2*PI,r_=R*s;p.set(cos(b)*r_,(v0-.5+dv*(v-.5)*(1-.5*abs(u-.45)))*0+dv*.55*(v-.5)*(1-.7*abs(u-.4)),sin(b)*r_).sub(c0).applyQuaternion(q);p.x+=x;p.y+=y;p.z+=z};me.malla(3,2,f(1),c,[.62,0,4],(u,v)=>[u*.3,v*.2]);me.malla(3,2,f(.93),c.map(v=>v*.8),[.7,0,4],(u,v)=>[u*.3,v*.2])};
 for(let i=0;i<26*cal;i++){const c=elige([[-2.5,-4.2],[3.9,-5.6],[-.4,-8.2],[6.2,-2.5],[-6.,-3.]]);tiesto(c[0]+az(-1,1)*.8,c[1]+az(-1,1)*.8,az(.10,.17),elige(COC))}
 // ánforas: enteras y rotas, medio hundidas
 const anfora=(x,z,rx,ry,hu,corta=1,R=.17,H=.82)=>{const c=elige(COC);pone(x,fino(x,z)+hu,z,rx,ry,0,1);const M4=m4.clone();const f=s=>(u,v,p)=>{const y=v*corta*(corta<1?1+.09*sin(u*25)*v+.10*sin(u*11+x)*v:1),b=u*2*PI,r_=anf(u,y,R,H)*s;p.set(cos(b)*r_,(y-.5)*H,sin(b)*r_).applyMatrix4(M4)};al.malla(14,11,f(1),c,[.6,0,4],(u,v)=>[u*2*PI*R,v*H],{cierra:true});if(corta<1)al.malla(14,4,f(-.93),c.map(v=>v*.55),[.8,0,4],(u,v)=>[u,v]);else for(const s of[-1,1]){const L=[];for(let i=0;i<=7;i++){const t=i/7,p=new V(s*(R*.36+.085*sin(t*PI)**.7+(1-t)*R*.42),(.70+.225*t-.5)*H+.03*sin(t*PI),0).applyMatrix4(M4);L.push([p.x,p.y,p.z])}al.tubo(L,.013,6,c,[.6,0,4])}};
 anfora(-3.9,-6.3,1.35,.6,.05);anfora(5.3,-4.2,1.75,2.4,.04,.62);anfora(-7.4,-1.8,1.2,-1.1,.02);anfora(8.6,-13.4,1.5,.3,.05);anfora(2.9,-15.8,.5,1.8,.12);anfora(-10.6,-8.4,1.6,2.2,.03,.55);
 // tablas y maderos del barco
 for(const[x,z,g,L,an,gr,su]of[[-2.9,-3.7,.5,1.15,.15,.030,.03],[4.2,-3.5,-.25,1.6,.17,.034,.02],[1.9,-6.9,1.2,.8,.12,.028,.03],[-5.9,-5.7,-.5,2.2,.20,.045,.05],[7.7,-8.2,.35,2.6,.19,.045,.04],[-1.6,-10.6,.1,1.9,.16,.04,.04],[9.6,-3.8,1.0,1.7,.18,.04,.04],[-8.8,-3.2,1.3,1.5,.16,.04,.03],[4.8,-11.6,-.7,2.9,.22,.06,.05],[-4.9,1.9,.8,1.3,.15,.03,.03],[3.5,2.9,-.6,1.2,.14,.03,.02],[-3.6,-14.4,-.2,3.2,.22,.06,.05]]){const c=cos(g)*L/2,s_=sin(g)*L/2,y=(x,z)=>max(alt(x,z),AGUA-.02)+su+.012;al.tabla([x-c,y(x-c,z-s_),z-s_],[x+c,y(x+c,z+s_)+az(-.01,.05),z+s_],an,gr,elige(MA),az(-.18,.18))}
 // lanzas clavadas y caídas, flechas, un remo
 const FRE=[.13,.092,.058],lanza=(a,b,punta=true)=>{const A=new V(...a),B=new V(...b),d=new V().subVectors(B,A).normalize();al.tubo([a,A.clone().lerp(B,.35).addScaledVector(d,0).toArray(),A.clone().lerp(B,.7).toArray(),b],(t)=>.0125-.003*t,6,FRE,[.55,0,0]);if(punta){const u=new V(d.y,-d.x,d.z*.2).normalize(),w=new V().crossVectors(d,u);al.malla(4,4,(x,v,p)=>{const t=x*2*PI,k=[.4,1,.75,.42,.02][round(v*4)];p.copy(B).addScaledVector(d,v*.22-.01).addScaledVector(u,cos(t)*.024*k).addScaledVector(w,sin(t)*.007*(k+.2))},[.42,.40,.37],[.38,1,2],(x,v)=>[v*.2,x*.05],{cierra:true})}};
 for(const[x,z,dx,dz,L,cl_]of[[-7.2,-5.9,.30,-.12,1.75,0],[8.4,-6.6,-.22,.16,1.9,0],[-9.5,-11.5,.42,.10,1.6,0],[6.4,-15.2,-.12,-.22,2.0,0],[-1.5,-16.8,.35,.1,1.8,0],[11.6,-10.2,-.4,.15,1.7,0]]){const y=alt(x,z);const n=hypot(dx,1,dz);lanza([x,y-.08,z],[x+dx/n*L,y+L/n,z+dz/n*L],false)}
 for(const[x,z,g,L]of[[2.6,-4.7,.35,2.1],[-4.6,-8.8,-.6,2.3],[-1.9,-2.5,2.6,1.3]]){const c=cos(g)*L/2,s_=sin(g)*L/2,y=(x,z)=>max(alt(x,z),AGUA-.01)+.035;lanza([x-c,y(x-c,z-s_),z-s_],[x+c,y(x+c,z+s_),z+s_])}
 for(let i=0;i<9;i++){const a=az(0,6.28),R=az(5.2,12),x=sin(a)*R,z=-3+cos(a)*R,y=alt(x,z),dx=az(-.35,.35),dz=az(.2,.7),n=hypot(dx,1,dz),L=az(.5,.68);const b=[x+dx/n*L,y+L/n,z+dz/n*L];al.tubo([[x,y-.05,z],b],.0045,5,[.32,.25,.16],[.6,0,0]);for(let k=0;k<3;k++){const t=k*2.09,ux=cos(t)*.024,uz=sin(t)*.024;al.malla(1,1,(u,v,p)=>p.set(lp(b[0],b[0]-dx/n*.13,v)+ux*u,lp(b[1],b[1]-.13/n,v)+.012*u,lp(b[2],b[2]-dz/n*.13,v)+uz*u),[.42,.38,.32],[.9,0,6],(u,v)=>[u*.02,v*.1])}}
 {const x=-5.6,z=-2.2,g=2.2,y=(x,z)=>max(alt(x,z),AGUA)+.045,L=2.7,c=cos(g),s_=sin(g),p0=[x,y(x,z),z],p1=[x+c*L*.7,y(x+c*L*.7,z+s_*L*.7),z+s_*L*.7],p2=[x+c*L,y(x+c*L,z+s_*L),z+s_*L];al.tubo([p0,p1],()=>.026,8,MA[2],[.6,0,0]);al.tabla(p1,p2,.17,.022,MA[2])}
 // cabo enrollado y medio hundido
 {const cabo=(x,z,n,R)=>{const L=[];for(let i=0;i<=n;i++){const a=i*.33,j=max(0,i-n*.72),r_=R*(1+.16*sin(a*.37)-.10*sin(a*.11)),px=x+cos(a)*r_+j*.045*(1+.3*sin(j*.5)),pz=z+sin(a)*r_*.8*(j?exp(-j*.12):1)+j*.02*sin(j*.4);L.push([px,max(lp(alt(px,pz)+.02,fino(px,pz),.5),AGUA-.01)+.008+.009*min(3,i/15|0)*(j?0:1),pz])}me.tubo(L,.0085,6,[.17,.135,.088],[.85,0,7])};cabo(2.3,-3.3,84,.14);cabo(-6.9,-4.4,92,.18)}
 // dos escudos tirados: madera por dentro, bronce picado por fuera
 const escudo=(x,z,rx,ry,su,c)=>{const y=max(alt(x,z),AGUA)+su,M4=pone(x,y,z,rx,ry,0,1).clone(),R=.43,pf=t=>t<.86?.105*(1-(t/.86)**2.2):-.006*sin((t-.86)/.14*PI)+.004;al.malla(26,7,(u,v,p)=>{const b=u*2*PI,t=v;p.set(cos(b)*R*t,pf(t)+.004*sin(b*3+x)*t,-sin(b)*R*t).applyMatrix4(M4)},(u,v)=>v>.84?[.26,.18,.085]:c(u,v),[.52,.55,2],(u,v)=>[cos(u*2*PI)*v*R,sin(u*2*PI)*v*R],{cierra:true});al.malla(20,3,(u,v,p)=>{const b=u*2*PI,t=v;p.set(cos(b)*R*t,pf(t)-.014*(1-t*t*.8),sin(b)*R*t).applyMatrix4(M4)},[.075,.055,.038],[.85,0,0],(u,v)=>[cos(u*2*PI)*v*R,sin(u*2*PI)*v*R],{cierra:true})};
 escudo(-4.5,-3.3,.34,.5,.10,(u,v)=>v<.10||abs(((u*8+.5)%1)-.5)*v<.16&&v<.62?[.24,.175,.095]:[.115,.022,.016]);escudo(5.9,-6.0,-.95,2.1,.26,(u,v)=>v>.5&&v<.60?[.10,.075,.045]:[.25,.18,.088]);
 // ---- a lo lejos: el barco, las rocas y lo que arde ----
 const B4=new T.Matrix4().makeRotationY(.18).setPosition(-3.5,1.36,-2.4),buena=(g,f)=>{const P=g.attributes.position;return i=>f(P.getX(i),P.getY(i),P.getZ(i))},gM=C.D.geo('w.mar_mah'),gA=C.D.geo('w.mar_are'),gP_=C.D.geo('w.mar_pie');
 le.copia(gM,B4,[.24,.185,.135],[.7,0,0,1],buena(gM,(x,y,z)=>z<-19.4&&y>-1.75));le.copia(gA,B4,[.50,.44,.35],[.9,0,6,1],buena(gA,(x,y,z)=>y>-.35&&z<-25.5));
 le.copia(gP_,new T.Matrix4().makeRotationY(-.1).scale(new V(1.25,1.5,1.2)).setPosition(2,1.4,-9),[.16,.15,.14],[.5,0,1,1]);
 for(const[x,z]of FU){for(let i=0;i<11;i++){const a=i*2.4+x,R=az(.25,.95),h=az(.5,1.5),y=alt(x,z);le.tabla([x+cos(a)*R,y-.05,z+sin(a)*R*.8],[x-cos(a)*R*.35,y+h,z-sin(a)*R*.3],az(.12,.26),.05,[.030,.024,.02],0,1)}}
 const VC='varying vec4 vK;varying vec2 vG;varying vec3 vP;',mC=prep(new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,side:2}),'lid-cosas',s=>{Object.assign(s.uniforms,{tL:W.tL,tB:W.tB});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aK;attribute vec2 aG;'+VC).replace('#include <begin_vertex>','#include <begin_vertex>\nvK=aK;vG=aG;vP=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+VC+'uniform sampler2D tL,tB;float ba_;vec2 pe_;'+DEB).replace('#include <map_fragment>',`#include <map_fragment>
 {float k=vK.z;vec4 n1=texture2D(tL,k<.5?vG*vec2(.9,14.):vG*2.3+vP.xy*.7),n2=deb(texture2D(tB,vG*(k<.5?vec2(.5,1.9):vec2(1.3))+vP.zx*.21));float v=n1.r;pe_=(k<.5?vec2(0.,n1.a*.55):n2.rg*(k>1.5&&k<2.5?.18:.45));
 if(k<.5)diffuseColor.rgb*=.55+.95*v;else if(k<1.5)diffuseColor.rgb*=.7+.6*n2.b;else if(k<2.5){float ox=smoothstep(.40,.75,n1.g*.6+n2.b*.4);diffuseColor.rgb=mix(diffuseColor.rgb*(.75+.5*v),diffuseColor.rgb*vec3(.30,.42,.36),ox*.6);}else diffuseColor.rgb*=.72+.56*n1.g;if(k>6.5)diffuseColor.rgb*=.45+.75*smoothstep(.15,.6,abs(fract(vG.x*42.+vG.y*22.)-.5)*2.);
 ba_=smoothstep(.075,.0,vK.w+(n2.b-.5)*.12+(n1.g-.5)*.10);ba_=max(ba_,smoothstep(.47,.62,n2.b*.5+n1.g*.5)*.85*step(vK.w,.9));if(k>2.5&&k<3.5)ba_*=.35;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.060,.046,.034)*(.6+.8*n2.b),ba_);}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(vK.x,.48,ba_);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vK.y*(1.-ba_)*.9;').replace('#include <normal_fragment_maps>',`{vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);normal=normalize(normal-(normalize(a)*pe_.x*.6+normalize(b)*pe_.y*.6)*(gl_FrontFacing?1.:1.)*smoothstep(9.,2.,length(vViewPosition)));}`)});tira_(mC);
 const mep=(c,q)=>{const m=new T.Mesh(c.geo(),mC);m.frustumCulled=false;m.receiveShadow=q>0;m.castShadow=q>1;e.add(m);return m},pie=[mep(me,1),mep(al,2),mep(le,0)];
 // ---- niebla en bancos, humo y llamas: un solo dibujo, de lejos a cerca ----
 const NA=[];{const mete=(k,x,y,z,w,h,f,a)=>NA.push([x,y,z,k,w,h,f,a]);for(let i=0;i<20*cal;i++){const z=-52+i/20*66,x=az(-40,40);mete(0,x,0,z,az(16,30),az(1.0,2.6)*(z<-20?1.9:1),azar(),az(.30,.62)*(z<-14?1:.62))}
  FU.forEach(([x,z],q)=>{const n=round((q?30:46)*sqrt(cal));for(let i=0;i<n;i++)mete(1,x,alt(x,z)+.55,z+.1*i/n,q,n,i,0);for(let i=0;i<7;i++)mete(2,x+az(-.55,.55),alt(x,z)+az(.05,.35),z+az(-.2,.3),az(.8,1.3),az(1.3,2.5),azar()*40,q);mete(3,x,alt(x,z)+.9,z+.4,6.5,6.5,azar(),q)});NA.sort((a,b)=>a[2]-b[2]-(a[3]-b[3])*.001)}
 const gN=tira_(new T.InstancedBufferGeometry());gN.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));gN.setIndex([0,1,2,0,2,3]);gN.setAttribute('aA',new T.InstancedBufferAttribute(new Float32Array(NA.flatMap(q=>q.slice(0,4))),4));gN.setAttribute('aB',new T.InstancedBufferAttribute(new Float32Array(NA.flatMap(q=>q.slice(4))),4));gN.instanceCount=NA.length;
 const mN=tira_(sueltos({tL:W.tL,kS:W.kS,nK:W.nK={value:1},fu:W.fu,fogColor:{value:new T.Color()},fogDensity:{value:0}},new T.ShaderMaterial({fog:true,defines:{AIRE_PROPIO:1},transparent:true,depthWrite:false,side:2,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:`#include <common>
#include <fog_pars_vertex>
attribute vec4 aA,aB;uniform float t,nK;varying vec2 u;varying vec4 k;varying vec3 vS;uniform vec3 L;void main(){u=position.xy;vec3 c=aA.xyz;float ki=aA.w;vec2 s=aB.xy*vec2(.5,1.);k=vec4(ki,1.,aB.z,aB.w);
 if(ki<.5){float x=c.x+t*(.35+.3*aB.z);x=mod(x+45.,90.)-45.;c.x=x;c.z+=1.6*sin(t*.05+aB.z*40.);c.y=${f4(AGUA)};k.y=aB.w*nK*smoothstep(45.,34.,abs(x));}
 else if(ki<1.5){/* la bocanada más vieja se pinta primero: la nueva sale siempre por delante */float T_=t*.026*aB.y,ks=floor(T_)-(aB.y-1.-aB.z),f=(T_-ks)/aB.y,se=fract(sin(mod(ks,977.)*12.9898)*4375.85),H=aB.x<.5?25.:19.;c.y+=H*pow(f,.85);float q=pow(f,1.35);c.xz+=vec2(12.,5.)*q+vec2(sin(t*.31+f*8.+aB.x*3.),cos(t*.27+f*7.))*(.12+1.5*f);s=vec2(1.15+3.9*pow(f,.85))*(.8+.5*se);c.y-=s.y*.5;s.x*=.5;s*=1.5;k=vec4(1.,smoothstep(.01,.07,f)*pow(1.-f,.9),f,se);}
 else if(ki<2.5){s*=.85+.2*sin(t*7.+aB.z);k.y=1.;}else{c.y-=s.y*.5;k.y=1.;}
 vec3 v=c-cameraPosition;vec2 h=normalize(v.xz);vec3 de=vec3(-h.y,0.,h.x),ar=vec3(0.,1.,0.);if(ki>.5&&ki<1.5){float g=k.w*6.28+t*.06*(k.w-.5);vec3 a=normalize(v);ar=normalize(cross(de,a));vec2 p=position.xy*vec2(1.,2.)-vec2(0.,1.);u=p;p=vec2(cos(g)*p.x-sin(g)*p.y,sin(g)*p.x+cos(g)*p.y);c+=de*p.x*s.x+ar*(p.y*.5+.5)*s.y;vec3 l=vec3(dot(L,de),dot(L,ar),dot(L,-a));vS=vec3(cos(g)*l.x+sin(g)*l.y,-sin(g)*l.x+cos(g)*l.y,l.z);}
 else{c+=de*position.x*s.x+ar*position.y*s.y;vS=c;if(ki<.5)k.y*=smoothstep(8.,17.,length(v.xz));}
 vec4 mvPosition=viewMatrix*vec4(c,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`#include <common>
#include <fog_pars_fragment>
uniform sampler2D tL;uniform float t,kS,nK;uniform vec3 L;uniform vec4 fu[2];varying vec2 u;varying vec4 k;varying vec3 vS;void main(){float a=0.,su=1.;vec3 c=vec3(0.);
 if(k.x<.5){float n=texture2D(tL,vec2(vS.x*.045+k.z*7.-t*.004,vS.y*.16+k.z*3.-t*.003)).r*.62+texture2D(tL,vec2(vS.x*.13-t*.011,vS.y*.33+k.z)).g*.38;float y=u.y+(n-.5)*.55;a=smoothstep(1.,.12,y)*smoothstep(.0,.10,u.y+.04)*smoothstep(1.,.35,abs(u.x))*smoothstep(.33,.66,n)*k.y;c=niebla(vFogW)*1.05;}
 else if(k.x<1.5){float f=k.z;vec2 q=u*.5+.5;vec4 n=texture2D(tL,q*(.20+.10*k.w)+k.w*5.3+vec2(0.,-t*.012)),n2=texture2D(tL,q*.62+k.w*9.1);float r=length(u),de=1.-r+(n.r-.5)*1.5+(n2.r-.5)*.62;a=smoothstep(-.06,.60,de)*smoothstep(1.,.60,r)*k.y*mix(1.,.50,f);if(a<.003)discard;
  vec3 N=normalize(vec3(u*.9+(n.ba*.10+n2.ba*.09),.75));float lu=clamp(dot(N,normalize(vS+vec3(0.,.25,0.)))*.5+.5,0.,1.);vec3 os=mix(vec3(.018,.015,.013),vec3(.20,.165,.135),smoothstep(0.,.75,f)),cl=mix(vec3(.20,.155,.115),vec3(.80,.66,.51),smoothstep(0.,.7,f));c=mix(os,cl,lu*lu*(.6+.6*(1.-smoothstep(.1,.7,de)))*(.6+.4*kS));c+=vec3(1.1,.30,.05)*smoothstep(.045,.0,f)*.5;c=mix(c,niebla(vFogW),espesor(vFogW)*.70);}
 else if(k.x<2.5){float T_=t*1.25+k.z;vec2 p=vec2(u.x,u.y);p.x+=(texture2D(tL,vec2(p.x*.12+T_*.07,p.y*.30-T_*.24)).r-.48)*1.5*p.y;p.x-=p.y*p.y*.25;float w=.62*pow(max(0.,1.-p.y),.6)*smoothstep(-.02,.10,p.y),d=1.-abs(p.x)/max(w,.001),q=texture2D(tL,vec2(p.x*.40+T_*.31,p.y*.34-T_*.55)).r;a=smoothstep(.02,.55,d*1.2-(q-.36)*2.1*(.3+p.y*1.3))*(1.-smoothstep(.6,1.,p.y));if(a<.004)discard;c=mix(vec3(.80,.085,.004),vec3(1.7,.42,.035),smoothstep(.1,.6,a));c=mix(c,vec3(2.9,1.35,.28),smoothstep(.55,1.,a)*(1.-p.y*.8));su=.9;c=mix(c,niebla(vFogW),espesor(vFogW)*.16);}
 else{float r=length(vec2(u.x,u.y*2.-1.));a=pow(max(0.,1.-r),2.6)*.13*fu[k.w<.5?0:1].z;c=vec3(1.5,.62,.18);su=0.;}
 gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*a,a*su);}`})));
 const bru=new T.Mesh(gN,mN);bru.frustumCulled=false;bru.renderOrder=5;e.add(bru);pie.push(bru);FU.forEach(([x,z],i)=>W.fu.value[i].set(x,z,1,0));
 // ---- huellas ----
 const cola=[],mP=tira_(new T.ShaderMaterial({uniforms:{},transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,vertexShader:`attribute vec4 aE;attribute vec2 aF;varying vec2 u;varying float f;varying vec2 g;void main(){u=position.xy*1.6;f=aF.x;g=vec2(cos(aE.w),sin(aE.w));vec2 q=u*vec2(aE.z*.42,aE.z);q=vec2(q.x*g.x+q.y*g.y,-q.x*g.y+q.y*g.x);gl_Position=vec4((aE.xy+q)/${f4(ZP)},0.,1.);}`,fragmentShader:`varying vec2 u;varying float f;varying vec2 g;float H(vec2 u){float e=length(u);return (1.-smoothstep(.62,1.,e))*.040-exp(-pow((e-1.18)/.17,2.))*.020*(.6+.6*u.y);}void main(){float h=H(u);vec2 s=vec2(H(u+vec2(.02,0.))-h,H(u+vec2(0.,.02))-h)/.02*vec2(8.,3.4);s=vec2(s.x*g.x+s.y*g.y,-s.x*g.y+s.y*g.x);gl_FragColor=vec4(h,s,1.-smoothstep(.75,1.15,length(u)))*f;}`,toneMapped:false}));
 const NQ=24,gP=tira_(new T.InstancedBufferGeometry());gP.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));gP.setIndex([0,1,2,0,2,3]);const aE=new T.InstancedBufferAttribute(new Float32Array(NQ*4),4),aF=new T.InstancedBufferAttribute(new Float32Array(NQ*2),2);gP.setAttribute('aE',aE);gP.setAttribute('aF',aF);
 const eP=new T.Scene(),cP=new T.OrthographicCamera(-1,1,1,-1,0,1),oP=new T.Mesh(gP,mP);oP.frustumCulled=false;eP.add(oP);
 {const a=r.getRenderTarget(),c=new T.Color(),al=r.getClearAlpha();r.getClearColor(c);r.setRenderTarget(rtP);r.setClearColor(0,0);r.clear(true,false,false);r.setClearColor(c,al);r.setRenderTarget(a)}
 const estampa=()=>{const n=min(NQ,cola.length/6|0);for(let i=0;i<n;i++){const k=i*6;aE.setXYZW(i,cola[k],cola[k+1],cola[k+2],cola[k+3]);aF.setXY(i,cola[k+4],0)}cola.splice(0,n*6);gP.instanceCount=n;aE.needsUpdate=aF.needsUpdate=true;const a=r.getRenderTarget(),ac=r.autoClear;r.autoClear=false;r.setRenderTarget(rtP);r.render(eP,cP);r.setRenderTarget(a);r.autoClear=ac};estampa();/* sin huellas: solo deja hecho el programa */
 let ngo=0,upx=0,upz=0;const pisa=(x,z,f=1,g)=>{if(g===undefined){const dx=x-upx,dz=z-upz;g=hypot(dx,dz)>.05&&hypot(dx,dz)<2?Math.atan2(dx,dz):(x*7.3+z*5.1)%6.28}upx=x;upz=z;if(abs(x)<ZP-.6&&abs(z)<ZP-.6)cola.push(x,z,f>1.6?.30*f:.155,g,min(1.3,.45+.55*f),0);if(AGUA-alt(x,z)>-.012){W.go.value[ngo].set(x,z,U.t.value,min(2,f));ngo=(ngo+1)%6}};
 // ---- sombras de los hombres: caja ancha y baja, mirando desde el sol ----
 sol.shadow.mapSize.set(2048,1024);{const c=sol.shadow.camera;c.left=-7;c.right=7;c.bottom=-2.6;c.top=2.6;c.near=1;c.far=70;c.updateProjectionMatrix()}sol.shadow.bias=-.0009;sol.shadow.normalBias=.018;sol.shadow.radius=1.6;sol.shadow.map?.dispose();{/* el lienzo de la sombra, sin el color que nadie mira */const q=sol.shadow.map=new T.WebGLRenderTarget(2048,1024,{format:T.RedFormat}),d=q.depthTexture=new T.DepthTexture(2048,1024,T.UnsignedShortType);d.format=T.DepthFormat;d.compareFunction=T.LessEqualCompare;d.minFilter=d.magFilter=T.LinearFilter}
 cam.near=.03;cam.far=300;cam.updateProjectionMatrix();
 const LU={sol:'#ffcf9a',solI:6.2,clave:'#cfd4e0',claveI:.30,cie:'#b9c2d2',sue:'#4c4034',hemiI:.45};let kA=0;
 clave.position.set(-1.5,2.2,4);
 const cen=new V(),ex=new V(),ey=new V(),UP=new V(0,1,0),de=new V();
 const M={...C,alt,fino,AGUA,SOL:U.L.value,VIE:[.8,.5],ojo:null,mando:{det:1},W,hondo:(x,z)=>max(0,AGUA-alt(x,z)),
  ambiente(k){kA=cl(k)},pisa,
  figura(i,x,z,alto=1.75,ancho=.24,color=null,sombra=false){if(i>=NF)return;W.fg.value[i].set(x,z,alto,sombra?-ancho:ancho);if(color)W.fc.value[i].set(...color);else if(!W.fc.value[i].x)W.fc.value[i].set(.05,.042,.036);W.nF.value=max(W.nF.value,i+1)},
  dibuja(dt,f){const t=U.t.value+=dt,k=kA;
   // el sol, tapado a ratos
   const v=.5+.5*sin(t*.13+.6)*sin(t*.071+1.1);W.kS.value=lp(lp(.62,1,ss(.15,.6,v)),.8,k);
   sol.color.set(LU.sol);sol.intensity=LU.solI*W.kS.value;clave.color.set(LU.clave);clave.intensity=LU.claveI*(1+.5*k);hemi.color.set(LU.cie);hemi.groundColor.set(LU.sue);hemi.intensity=LU.hemiI*(1+.25*k);e.environmentIntensity=.68*(1+.25*k);r.toneMappingExposure=lp(.92,1.08,k);
   W.cS.value.copy(sol.color).multiplyScalar(sol.intensity);W.cH.value.set(LU.cie).multiplyScalar(3.5*(1+.25*k));W.cR.value.set(LU.sue).multiplyScalar(2.6*(1+.25*k));
   cam.updateMatrixWorld();const m=cam.matrixWorld.elements;/* rumbo por la derecha de la cámara: vale también mirando al suelo */
   {/* la malla no sigue cada temblor de la cabeza: gira a pasos de una columna, va detrás con holgura y solo cambia de escala si cambia de verdad la altura. Así el relieve no baila */
    const q=W.oj.value,h=max(.05,cam.position.y-alt(cam.position.x,cam.position.z)),ho=min(.10,.4*h),dx=cam.position.x-q.x,dz=cam.position.z-q.y,l=hypot(dx,dz);if(l>ho){const s=1-ho/l;q.x+=dx*s;q.y+=dz*s}q.z=round(Math.atan2(m[2],-m[0])/DA)*DA;const w=cl(h*.30,.03,.8);if(abs(Math.log(w/q.w))>.22)q.w=w}
   // caja de sombra: centrada un poco por delante, a saltos de un punto para que no tiemble
   de.set(-m[8],0,-m[10]).normalize();cen.set(f.x+de.x*1.6,f.y+.9,f.z+de.z*1.6);ex.crossVectors(UP,SOL).normalize();ey.crossVectors(SOL,ex);const px=14/2048,py=5.2/1024,a=cen.dot(ex),b=cen.dot(ey);cen.addScaledVector(ex,round(a/px)*px-a).addScaledVector(ey,round(b/py)*py-b);sol.target.position.copy(cen);sol.position.copy(cen).addScaledVector(SOL,30);sol.target.updateMatrixWorld();
   for(let i=0;i<2;i++)W.fu.value[i].z=(1+.10*sin(t*11.3+i*2)+.07*sin(t*17.9+1.2+i)+.05*sin(t*29.1))*(i?.8:1);W.nK.value=lp(1,.7,k);W.nv.value=M.ojo?.nivel??2;
   W.tSh.value=sol.shadow.map?.depthTexture||nada;if(cola.length)estampa();
   r.info.reset();if(M.ojo)M.ojo.dibuja(dt);else r.render(e,cam)},
  mide(w,h){r.setSize(w,h,false);U.uRes.value.set(1/w,1/h);cam.aspect=w/h;cam.updateProjectionMatrix();M.ojo?.mide?.(w,h)},
  tira(){for(const o of[domo,suelo,...pie])o.removeFromParent();for(const x of basura)(x.renderTarget||x).dispose();basura.length=0;sol.shadow.map?.dispose();sol.shadow.map=null;[K_.fog_pars_fragment,K_.fog_fragment,K_.tonemapping_fragment]=antes;usa(null)}};
 return M},{losas:[]});
