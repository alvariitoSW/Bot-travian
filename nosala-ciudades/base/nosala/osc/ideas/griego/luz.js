// Pinta las piezas griegas: una sola hoja múltiple (piedra, mampostería, adobe, estuco), estuco que se cae, chorretones y liquen. Un dibujo por pieza y talla.
import * as T from 'three';import * as V from '../../../verde.js';
const Q=new URLSearchParams(location.search),B=import.meta.url.replace(/[^/]*$/,'');
const GLSL=`uniform highp sampler2DShadow gS1,gS2;uniform highp sampler2D gO;uniform mat4 gM1,gM2;uniform vec4 gB;uniform float gK;
float gkS(highp sampler2DShadow S,vec3 q,float r){float a=0.;for(int i=0;i<6;i++){float t=float(i)*2.4,k=sqrt((float(i)+.5)/6.)*r;a+=texture(S,q+vec3(cos(t)*k,sin(t)*k,0.));}return a/6.;}
float grkSol(vec3 w){if(gK<.5)return 1.;vec3 q=(gM1*vec4(w,1.)).xyz;if(all(greaterThan(q,vec3(.01)))&&all(lessThan(q,vec3(.99)))){q.z-=.0007;return gkS(gS1,q,.0007);}q=(gM2*vec4(w,1.)).xyz;if(all(greaterThan(q,vec3(.004)))&&all(lessThan(q,vec3(.996)))){q.z-=.0009;return gkS(gS2,q,.00045);}return 1.;}
vec2 grkO(vec2 P){vec2 u=(P-gB.xy)*gB.zw;if(gK<.5||u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec2(1.,-99.);return textureLod(gO,u,0.).rg;}
`;
const VERT=`attribute vec4 aK,aC,aN;attribute vec4 iT;varying vec3 w,q,nl;varying vec4 k,c;varying float ao,sI;flat varying vec3 ex,ey;flat varying vec4 kT,eT;
void main(){vec4 p=instanceMatrix*vec4(position,1.);w=p.xyz;q=position;nl=aN.xyz;k=vec4(aK.x*255.,aK.yzw);float t=step(7.5,k.x);k.x-=t*8.;c.rgb=aC.rgb*aC.rgb;c.rgb=mix(c.rgb,iT.rgb,t);c.a=t;ao=aN.w;sI=fract(iT.a);kT=step(1.,iT.a)*(1.-step(2.,iT.a))*vec4(iT.rgb,1.);eT=vec4(iT.rgb,step(2.,iT.a));mat3 m=mat3(instanceMatrix);ex=normalize(m[0]);ey=normalize(m[1]);gl_Position=projectionMatrix*viewMatrix*p;}`;
const FRAG=`varying vec3 w,q,nl;varying vec4 k,c;varying float ao,sI;flat varying vec3 ex,ey;flat varying vec4 kT,eT;uniform highp sampler2DArray tC,tN;uniform vec3 uE[4];
vec3 e_;vec4 L_(highp sampler2DArray S,vec3 p,float m,float K,vec2 o){return texture(S,vec3(vec2(p.z,-p.y)*K+o,m))*e_.x+texture(S,vec3(p.xz*K+.3+o,m))*e_.y+texture(S,vec3(vec2(p.x,-p.y)*K+.6+o,m))*e_.z;}
void main(){vec3 N=normalize(nl),N0=N;float ds=distance(w,cameraPosition),m=floor(k.x+.5),s=k.y,s2=fract(s*17.31+sI*7.7),cer=smoothstep(60.,18.,ds);e_=pow(abs(N),vec3(6.));e_/=dot(e_,vec3(1.));
 vec3 p=q+vec3(sI*7.3,0.,sI*3.1);vec2 o=m<.5?vec2(s,s2)*5.:vec2(0.);
 float K=m<.5?.40:m<1.5?.40:m<2.5?.80:.55;
 vec4 a=L_(tC,p,m,K,o),n=L_(tN,p,m,K,o);vec3 b=vec3(0.);{vec2 v=n.xy*2.-1.;b=vec3(0.,v.y,v.x)*e_.x+vec3(v.x,0.,-v.y)*e_.y+vec3(v.x,v.y,0.)*e_.z;}
 float g1=texture2D(tL,vec2(q.x+q.z,q.y)*.11+sI*3.).r,g2=texture2D(tL,vec2(q.x-q.z*.8,q.y*1.2)*.37+s*3.+sI).g,g3=texture2D(tL,w.xz*.045+w.y*.03).r;
 vec3 al=a.rgb*2.17;float hu=n.b;vec3 co=c.rgb;if(c.a>.5)co=vec3(.36,.25,.17);
 if(m<.5){co*=mix(vec3(.86,.90,.97),vec3(1.12,1.0,.84),smoothstep(.35,.65,g1*.6+s2*.4));al=mix(vec3(dot(al,vec3(.333))),al,1.2);al=pow(al,vec3(1.15));}
 if(m>.5&&m<1.5){al=pow(al,vec3(1.1))*.92;}
 if(m>1.5&&m<2.5){/* hiladas de adobe de 9 cm, nunca vetas de pie */float y=q.y*10.2,f=abs(fract(y)-.5),fi=floor(y),x=abs(fract((q.x+q.z)*2.05+.5*mod(fi,2.))-.5),ju=max(smoothstep(.40,.47,f),smoothstep(.465,.49,x)*.8)*smoothstep(40.,12.,ds)*(1.-e_.y)*smoothstep(.3,.55,g2+.12);ju*=smoothstep(.42,.62,g1*.5+g2*.5);co*=vec3(.94,1.02,1.13)*(1.-.26*ju);co*=.80+.42*g1;b.y+=(fract(y)-.5)*-1.2*smoothstep(.38,.47,f)*(1.-e_.y)*smoothstep(30.,8.,ds)*.8;b*=vec3(.35,.8,.35);hu=mix(.72,hu,.30);al=mix(vec3(1.),al,.55);{float r1=abs(texture2D(tL,vec2((q.x+q.z)*.115+s,q.y*.062+sI)).g-.5),r2=abs(texture2D(tL,vec2((q.x-q.z)*.19+s*2.,q.y*.13)).r-.5);co*=1.-.55*(1.-e_.y)*smoothstep(45.,15.,ds)*smoothstep(.46,.56,g2*.4+g3*.6)*max(smoothstep(.0060,.0010,r1),.6*smoothstep(.004,.0008,r2));}co*=.96+.10*fract(sin(fi*12.9+floor((q.x+q.z)*2.05+.5*mod(fi,2.))*4.7)*43.7);}
 if(m>2.5)co*=.86+.3*g2;
 // en el tajo, cada siglo tiene su piedra: el tono de su estuco le tiñe el muro
 if(kT.a>.5&&c.r+c.g>.26){vec3 z=kT.rgb/dot(kT.rgb,vec3(.333));z=pow(z,vec3(z.b>z.r?2.1:1.35));co*=mix(vec3(1.),z,m>1.5?.75:.92)*mix(1.,clamp(dot(kT.rgb,vec3(.333))/.42,.62,1.35),.6);}
 vec3 A=al*co;float rel=1.;
 // el estuco: una costra que se cae a trozos y se queda en los rincones
 float en=k.w;if(en>.015&&m>.5){float z=g1*.62+g2*.38,az_=step(eT.r,eT.b)*eT.a,um=mix(.66,.34,en)-eT.a*(.022+.055*smoothstep(1.5,1.35,q.y))+az_*.045*smoothstep(.35,.75,g3);float h=z-um+(hu-.6)*.10,cos_=smoothstep(-.004,.012,h);vec4 ec=L_(tC,p,3.,.36,vec2(s)),nc=L_(tN,p,3.,.36,vec2(s));vec3 et=c.a>.5?c.rgb:vec3(.60,.53,.43);if(c.a>.5&&et.b>et.r)et*=vec3(.70,.94,1.20);
  // casas: zócalo pintado hasta el pecho, una raya y encima el mismo tono, lavado
  if(eT.a>.5&&c.a<.5&&m<2.5){vec3 z=eT.rgb*(eT.b>eT.r?vec3(.76,.95,1.16):vec3(1.));float za=smoothstep(1.42,1.45,q.y+(g2-.5)*.02),ra=smoothstep(.045,.035,abs(q.y-1.52));et=mix(z,mix(z,vec3(.66,.60,.49),.38),za);et=mix(et,z*.65,ra*.75);}float lu=smoothstep(.0,.22,h);et=mix(et*vec3(.80,.78,.76),et,lu);/* de cerca al borde queda la mano de cal */et=mix(vec3(.62,.56,.47),et,smoothstep(.015,.06,h));
  vec3 E=ec.rgb*2.0*et*(.86+.28*g2);float sh=smoothstep(-.035,-.002,h)*(1.-cos_);A=mix(A*(1.-.42*sh),E,cos_);{vec2 v=nc.xy*2.-1.;b=mix(b,vec3(0.,v.y,v.x)*e_.x+vec3(v.x,v.y,0.)*e_.z,cos_);}rel=mix(1.,.8,cos_);hu=mix(hu,.75,cos_);
  float gr=length(vec2(dFdx(h),dFdy(h)));}
 // grietas y canto: el filo de cada piedra, claro y comido
 A*=mix(1.,.45+.85*hu,.9);if(m<.5)A=mix(A,A*1.22+.02,smoothstep(.55,1.,k.z)*.55*smoothstep(.35,.6,g2+hu*.2));
 N=normalize(N+b*(m<.5?1.35:m<1.5?1.5:1.1)*rel*mix(.45,1.,cer));mat3 R=mat3(ex,ey,cross(ex,ey));N=normalize(R*N);vec3 Nw=normalize(R*N0);if(!gl_FrontFacing){N=-N;Nw=-Nw;}
 // lo que hacen cien inviernos: chorretones, tierra al pie, liquen y polvo arriba
 float ab=1.-smoothstep(.1,.6,Nw.y),ch=texture2D(tL,vec2((q.x+q.z)*.55+s*.0,q.y*.045+sI)).g*.65+texture2D(tL,vec2((q.x+q.z)*1.7,q.y*.09+.4)).r*.35;A*=mix(vec3(1.),vec3(.50,.50,.52),smoothstep(.47,.62,ch)*ab*(m>1.5&&m<2.5?.22:m>.5&&m<1.5?.34:.55));
 vec2 O=grkO(w.xz);float hs=max(0.,w.y-O.y);A=mix(A,A*vec3(.62,.54,.42)+vec3(.030,.021,.013),smoothstep(.75+.5*g1,.0,hs)*.75*step(-50.,O.y));
 float stC_=0.,stB_=0.;
 {vec2 dq_=w.xz-vec2(530.,88.);float gu_=dot(dq_,vec2(-.741536,-.670913)),gv_=dot(dq_,vec2(.670913,-.741536)),ge_=4.5+6.*sin((gu_-58.)*.052),gd_=abs(gv_-ge_);float uTr_=smoothstep(52.8,57.2,gu_)*smoothstep(84.2,79.8,gu_),dTr_=smoothstep(3.45,2.75,gd_);stC_=uTr_*dTr_*smoothstep(.16,.04,hs);stB_=uTr_*dTr_*smoothstep(1.15,.20,hs);if(stC_>.001&&m<.5){float grC_=texture2D(tL,w.xz*3.8+.21).r;vec3 dustC_=mix(vec3(.24,.185,.125),vec3(.36,.28,.19),smoothstep(1.6,.4,gd_))*(.78+.44*grC_);float bor_=max(smoothstep(.022,.001,hs)*.86,smoothstep(.56,.96,k.z)*smoothstep(.050,.008,hs)*.62);A=mix(A,dustC_,bor_*stC_*.88);}if(stB_>.001&&m<1.5){float lumB_=dot(A,vec3(.30,.58,.12));vec3 warmB_=vec3(lumB_*1.16,lumB_*.99,lumB_*.76);float frio_=smoothstep(-.01,.05,A.b-A.r*.90);A=mix(A,warmB_,stB_*(.34+.46*frio_));float pieB_=smoothstep(.38,.02,hs)*stB_;A=mix(A,vec3(.30,.235,.16)*(.75+.5*g2),pieB_*.42);}}
 float up=smoothstep(.45,.9,Nw.y+(g2-.5)*.3);if(m<1.5||en<.01)A=mix(A,vec3(.40,.345,.27)*(.75+.5*g2),up*.38);
 float li=smoothstep(.56,.66,g2*.55+g3*.45)*smoothstep(-.3,.6,Nw.y);if(m<1.5)A=mix(A,mix(vec3(.40,.31,.15),vec3(.44,.445,.38),step(.47,g1))*(.6+.6*hu),li*.55);A=mix(A,A*vec3(.72,.82,.55),smoothstep(.52,.66,g3)*up*.6);
 // luz: la misma de la isla (en la calle estrecha entra rebote cálido de los muros al sol)
 float aoT=ao*ao*.35+ao*.65;aoT*=mix(O.x,1.,smoothstep(.2,3.5,hs))*(.62+.38*smoothstep(.15,.65,hu));
 float nd=dot(N,L),so=nube(w.xz);if(dot(Nw,L)>-.12)so*=grkSol(w+Nw*(.05+.0006*ds));else so=0.;
 vec3 ci=mix(vec3(.055,.065,.092)*2.0,cCie,smoothstep(.0,.8,aoT))*(.28+.72*aoT);
 float wAmb_=max(stC_*.64,stB_*.56);if(wAmb_>.001)ci=mix(ci,vec3(.90,.69,.48)*dot(ci,vec3(.333))*1.20+cReb*.30,wAmb_);
 vec3 r=A*(ci*(.56+.44*N.y)+cReb*1.5*aoT*(1.-.6*N.y)+cSol*so*max(nd*.97+.03,0.)*1.12*(.6+.4*aoT));
 r+=A*cSol*so*pow(1.-max(dot(N,normalize(cameraPosition-w)),0.),4.)*max(dot(normalize(w-cameraPosition),L),0.)*.5;
 gl_FragColor=vec4(aire(r,w),1.);`;
/** Un olivo dejado cien años: tronco retorcido y hueco, copa abierta de plata y corro de pies nuevos */
const olivo=(S,x,y,z,h,az,det)=>{const r=(a,b)=>a+(b-a)*az(),{L,H}=S,R=h*r(.062,.085),nT=2+(az()*2|0),g=az()*6.3,tw=(az()<.5?-1:1)*r(1.2,2.2),pu=[];
 for(let k=0;k<nT;k++){const a=g+k/nT*6.283,ho=h*r(.26,.36),K=[];for(let i=0;i<=5;i++){const t=i/5,b=a+tw*t,rr=R*(1.25-.75*Math.sin(t*2.6))*(1+.3*(az()-.5));K.push([x+Math.cos(b)*rr+t*R*1.4*Math.cos(a),y-.25+ho*t*1.1,z+Math.sin(b)*rr+t*R*1.4*Math.sin(a)])}V.tubo(L,K,det>.5?14:7,u=>R*(1.05-.42*u)*(1+.12*Math.sin(u*17+k)),det>.5?9:5,{sur:.22,ao:(p,u)=>.45+.4*u});pu.push(K[5])}
 const hoja=(c,rad,n,t,cen,ach=.8)=>{const o0=az();for(let i=0;i<n;i++){const u=az()*1.7-.7,f=az()*6.283,s=Math.sqrt(Math.max(0,1-u*u)),d=rad*(az()<.25?r(.3,.7):r(.72,1.12)),v=[Math.cos(f)*s,u,Math.sin(f)*s],o=[c[0]+v[0]*d,c[1]+v[1]*d*ach,c[2]+v[2]*d];let q=[0,1,2].map(k=>v[k]+(o[k]-cen[k])*.15);q[1]+=.2;const l=Math.hypot(...q);q=q.map(v=>v/l);let a=[r(-1,1),r(-.8,1.2),r(-1,1)],la=Math.hypot(...a);a=a.map(v=>v/la);let b=[r(-1,1),r(-1,1),r(-1,1)];const e=a[0]*b[0]+a[1]*b[1]+a[2]*b[2];b=b.map((v,k)=>v-e*a[k]);const lb=Math.hypot(...b);b=b.map(v=>v/lb);const W=t*r(.7,1.25),k=H.P.length/3,gg=(az()*4)|0,som=Math.min(1,.40+.60*Math.max(0,Math.min(1,(v[1]+.7)/1.2)))*(.55+.45*Math.min(1,d/rad));for(const[p,m]of[[-1,-1],[1,-1],[-1,1],[1,1]]){H.P.push(...[0,1,2].map(j=>o[j]+(b[j]*p*.62+a[j]*m)*W));H.N.push(...q);H.C.push(som,.5,(i*.618)%1,o0);H.O.push(...o);H.UV.push((gg%2+(p+1)/2)*.5,((gg>>1)+(m+1)/2)*.5)}H.I.push(k,k+1,k+2,k+1,k+3,k+2)}};
 const cen=[x,y+h*.62,z],n=5+(az()*3|0);for(let k=0;k<n;k++){const p=pu[k%nT],a=g+k/n*6.283+r(-.4,.4),l=h*r(.22,.42),q=[x+Math.cos(a)*l,y+h*r(.60,.92),z+Math.sin(a)*l];if(az()<.05){V.tubo(L,[p,[(p[0]+q[0])/2,p[1]+h*.12,(p[2]+q[2])/2],q],5,u=>R*.42*(1-u*.85),4,{ao:()=>.75});continue}V.tubo(L,[p,[p[0]*.5+q[0]*.5+r(-.2,.2),p[1]+(q[1]-p[1])*.4,p[2]*.5+q[2]*.5+r(-.2,.2)],q],6,u=>R*.5*(1-u*.8),det>.5?5:3,{sur:.12,ao:()=>.7,mec:u=>u*.2});for(let j=0;j<3;j++){const b=a+r(-1.3,1.3),e=h*r(.05,.20);hoja([q[0]+Math.cos(b)*e,q[1]+h*r(-.12,.10),q[2]+Math.sin(b)*e],h*r(.11,.17),Math.round(58*det)+6,.17/Math.pow(det+.05,.42),cen)}}
 for(let k=0;k<7;k++){const a=k*.9+g,b=R*r(1.6,3),t=[x+Math.cos(a)*b*1.5,y+h*r(.14,.30),z+Math.sin(a)*b*1.5];V.tubo(L,[[x+Math.cos(a)*b*.7,y-.1,z+Math.sin(a)*b*.7],[(x+t[0])/2,(y+t[1])/2,(z+t[2])/2],t],4,u=>.025*(1-.6*u),3,{ao:()=>.6});hoja([t[0],t[1]-.1,t[2]],h*.075,Math.round(20*det)+3,.14/Math.pow(det+.05,.42),[x,y+.3,z],1.3)}};
const mata=(S,x,y,z,h,az,n,sec)=>{const{H}=S,r=(a,b)=>a+(b-a)*az(),ti=az();for(let i=0;i<n;i++){const f=az()*6.283,u=az(),d=h*.8*Math.sqrt(az()),o=[x+Math.cos(f)*d,y+h*(.12+.75*u*(1-.5*d/h)),z+Math.sin(f)*d],q=[Math.cos(f)*.6,.9,Math.sin(f)*.6],W=h*r(.22,.36),k=H.P.length/3,g=az()*3.14,gg=(az()*4)|0,ti_=r(-.5,.5);for(const[p,m]of[[-1,-1],[1,-1],[-1,1],[1,1]]){H.P.push(o[0]+Math.cos(g)*p*W*.7+ti_*m*W*.6,o[1]+m*W,o[2]+Math.sin(g)*p*W*.7);H.N.push(...q);H.C.push(.35+.65*u,.35,(i*.618)%1+sec,ti);H.O.push(...o);H.UV.push((gg%2+(p+1)/2)*.5,((gg>>1)+(m+1)/2)*.5)}H.I.push(k,k+1,k+2,k+1,k+3,k+2)}};
export async function monta(A,F){const{e,pinta,mT,mH,W}=A,t0=performance.now();
 const buf=await(await fetch(B+'../../bin/i_grk.bin?'+Date.now())).arrayBuffer(),L4=new DataView(buf).getUint32(0,true),{IDX}=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,L4))),b0=4+L4,PU=await(await fetch(B+'puestas.json?'+Date.now())).json();
 const carga=async f=>{const o=new OffscreenCanvas(1024,1024),x=o.getContext('2d',{willReadFrequently:true}),D=new Uint8Array(1024*1024*4*4);for(let i=0;i<4;i++){const im=await createImageBitmap(await(await fetch(B+'tex/grk_'+['pie','mam','ado','est'][i]+f+'.webp')).blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'});x.drawImage(im,0,0);D.set(x.getImageData(0,0,1024,1024).data,i*1024*1024*4)}const t=new T.DataArrayTexture(D,1024,1024,4);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(f==='_c')t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};
 const nada=()=>{const t=new T.DepthTexture(1,1,T.UnsignedIntType);t.compareFunction=T.LessEqualCompare;t.needsUpdate=true;return t},U={gS1:{value:nada()},gS2:{value:nada()},gO:{value:new T.DataTexture(new Float32Array(4),1,1,T.RGBAFormat,T.FloatType)},gM1:{value:new T.Matrix4()},gM2:{value:new T.Matrix4()},gB:{value:new T.Vector4(0,0,1,1)},gK:{value:0}};
 const mt=pinta({tC:{value:await carga('_c')},tN:{value:await carga('_n')}},VERT,FRAG,{side:2});mt.defines={};
 // ── cada pieza, una vez en memoria ──
 const TI={},geo=n=>{const d=IDX[n],ib=new T.InterleavedBuffer(new Float32Array(buf.slice(b0+d.o,b0+d.o+d.n*24)),6),u8=new T.InterleavedBuffer(new Uint8Array(ib.array.buffer),24),i8=new T.InterleavedBuffer(new Int8Array(ib.array.buffer),24),g=new T.BufferGeometry(),n4=new Float32Array(d.n*4);for(let i=0;i<d.n;i++){for(let k=0;k<3;k++)n4[i*4+k]=i8.array[i*24+12+k]/127;n4[i*4+3]=u8.array[i*24+15]/255}g.setAttribute('position',new T.InterleavedBufferAttribute(ib,3,0));g.setAttribute('aN',new T.BufferAttribute(n4,4));g.setAttribute('aK',new T.InterleavedBufferAttribute(u8,4,16,true));g.setAttribute('aC',new T.InterleavedBufferAttribute(u8,4,20,true));const o=b0+d.o+d.n*24;g.setIndex(new T.BufferAttribute(d.g===4?new Uint32Array(buf.slice(o,o+d.i*4)):new Uint16Array(buf.slice(o,o+d.i*2)),1));return g};
 const m4=new T.Matrix4(),qx=new T.Quaternion(),eu=new T.Euler(),po=new T.Vector3(),es=new T.Vector3(),grupos={};PU.L.push(['tapa',0,0,0,0,1,1,0,0,.4,.3,.2,0]);
 for(const o of PU.L){const[n,x,y,z,g,k,ey,vx,vz,r,v,b,s]=o;eu.set(vx,g,vz,'YXZ');m4.compose(po.set(x,y,z),qx.setFromEuler(eu),es.set(k,k*ey,k));(grupos[n]??=[]).push({M:m4.clone(),t:[r,v,b,s*.98+(n.startsWith('tajo')?1:o[13]||0)],x,y,z,r:IDX[n].r*k*Math.max(1,ey)})}
 const mias=[];for(const n in grupos)for(const f of n==='tapa'?['']:['','_l']){const G=grupos[n],g=geo(n+f),o=new T.InstancedMesh(g,mt,G.length);const at=new T.InstancedBufferAttribute(new Float32Array(G.length*4),4);g.setAttribute('iT',at);o.frustumCulled=false;o.matrixAutoUpdate=false;o.userData={n,f,G,at,tri:IDX[n+f].i/3};e.add(o);mias.push(o)}
 // ── olivos, parras y matas ──
 const az=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(4242),sube=(S,m1,m2,cul=0)=>{for(const[G,m]of[[S.L,m1],[S.H,m2]]){if(!G.I.length)continue;const g=new T.BufferGeometry(),at=(n,a,k)=>g.setAttribute(n,new T.Float32BufferAttribute(a,k));at('position',G.P,3);at('normal',G.N,3);at('aC',G.C,4);if(G.O){at('aO',G.O,3);at('uv',G.UV,2)}g.setIndex(G.I);if(cul){g.computeBoundingSphere();g.boundingSphere.radius+=2.5}const o=new T.Mesh(g,m);o.frustumCulled=!!cul;o.matrixAutoUpdate=false;o.userData.verde=G===S.H?2:1;e.add(o);mias.push(o)}};
 const tinte=(a,b,c,d,x)=>{let f=mH.fragmentShader.replace('vec3(.030,.070,.028),vec3(.115,.165,.040)',a).replace('vec3(.150,.150,.040)',b).replace('vec3(.26,.30,.035),vec3(.52,.42,.065)',c);const m=mH.clone();m.uniforms=mH.uniforms;m.fragmentShader=f;return m},mO=tinte('vec3(.070,.086,.060),vec3(.265,.290,.205)','vec3(.33,.34,.26)','vec3(.24,.27,.12),vec3(.34,.34,.17)'),mV=tinte('vec3(.075,.105,.022),vec3(.330,.360,.075)','vec3(.40,.36,.10)','vec3(.30,.30,.06),vec3(.50,.40,.09)'),mM=tinte('vec3(.055,.062,.030),vec3(.200,.185,.090)','vec3(.30,.235,.115)','vec3(.30,.27,.09),vec3(.42,.32,.12)');
 const cx=+(Q.get('ox')??F.xz(110,70)[0]),cz=+(Q.get('oz')??F.xz(110,70)[1]);{const S=V.saco(),S2=V.saco();for(const[x,z,y,h]of PU.OLIVOS){const[ou]=F.uv(x,z);olivo(ou>92?S:S2,x,y,z,h,az,Math.hypot(x-cx,z-cz)<60?1:.6)}sube(S,mT,mO,1);sube(S2,mT,mO,1);const M=V.saco();{const V_=V.saco();for(const[x,z,y,h]of PU.PARRAS)mata(V_,x,y+.30,z,h,az,34,az()<.25?.3:0);sube(V_,mT,mV,1)}for(const[x,z,y,h]of PU.MATAS)mata(M,x,y-.05,z,h,az,Math.round(7+13*h),az()<.55?.35:0);
  for(let i=0;i<2600;i++){const u=-25+az()*170,v=-75+az()*190,[x,z]=F.xz(u,v),p=F.plaza2(u,v),c=F.calle2(u,v),hu=F.hueco(u,v);if(p<-3||c<-.6||hu<-1.2&&hu>-9||F.fila(u,v)&&az()<.32)continue;const y=A.alt(x,z);if(y<7)continue;const n=F.ru2(u*.12+9,v*.12)+.5*F.ru2(u*.4,v*.4),[b,m]=F.bancal(u,v);if(n<(m<1.4?-.3:p<2||c<1?.16:.10))continue;const h=(az()<.12?1.0:.42)*(.6+.8*az());mata(M,x,y-.05,z,h,az,Math.round(8+14*h),az()<.5?.35:0)}sube(M,mT,mM)}
 // ── hierba en masa al viento en el tramo u=57..80 (+4 m paso): 3 plantas en un solo dibujo ──
 // tipo 0: brizna larga y curva · tipo 1: espiga seca alta que sobresale · tipo 2: planta baja ancha que tapa la tierra
 if(PU.HIERBA_CALLE?.length){const GP=[],GG=[],GR=[],GI=[];let hs=9187;const hr=()=>(hs=(hs*16807)%2147483647)/2147483647;
  for(const row of PU.HIERBA_CALLE){const[mx,my,mz,rad,alt,dens,seca,sem,tipo=0]=row;const tp=tipo|0,nb=Math.max(4,Math.min(34,dens|0));
   for(let b=0;b<nb;b++){const a=hr()*6.283,rr=Math.sqrt(hr())*rad,bx=mx+Math.cos(a)*rr,bz=mz+Math.sin(a)*rr,by=(A.alt?A.alt(bx,bz):my)-.024;
    const dir=a+(hr()-.5)*1.15,dx=Math.cos(dir),dz=Math.sin(dir),sx=-dz,sz=dx,dry=hr()<seca?.82+.18*hr():hr()*.28,ph=(sem+hr()*.32)%1,tag=tp*2+dry;
    const o=GP.length/3;
    if(tp===1){
     // Espiga seca alta (30–46 cm): tallo fino + espiga dorada bien legible arriba
     const h=alt*(.78+.38*hr()),arch=.34+.48*hr(),droop=.26+.28*hr(),VS=[0,.55,.78,1],WS=[.011,.009,.034,0];
     for(let s=0;s<VS.length;s++){const v=VS[s],bend=arch*v*v,py=by+h*(v-droop*v*v*v),px=bx+dx*h*bend,pz=bz+dz*h*bend,w=WS[s]*.5;
      if(s<VS.length-1){GP.push(px-sx*w,py,pz-sz*w,px+sx*w,py,pz+sz*w);GG.push(v,h,tag,ph,v,h,tag,ph);GR.push(bx,bz,-1,bx,bz,1)}
      else{GP.push(px,py,pz);GG.push(1,h,tag,ph);GR.push(bx,bz,0)}}
     GI.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4,o+3,o+5,o+4,o+4,o+5,o+6);
    }else if(tp===2){
     // Planta baja ancha (6–15 cm): rosetas frondosas que tapan por completo la tierra desnuda
     const h=alt*(.60+.72*hr()),w0=.048+.030*hr(),arch=1.15+.95*hr(),droop=.44+.28*hr(),VS=[0,.46,1];
     for(let s=0;s<VS.length;s++){const v=VS[s],bend=arch*v*v,py=by+h*(v-droop*v*v*v),px=bx+dx*h*bend,pz=bz+dz*h*bend,w=w0*(1-Math.pow(v,1.30))*.5;
      if(s<VS.length-1){GP.push(px-sx*w,py,pz-sz*w,px+sx*w,py,pz+sz*w);GG.push(v,h,tag,ph,v,h,tag,ph);GR.push(bx,bz,-1,bx,bz,1)}
      else{GP.push(px,py,pz);GG.push(1,h,tag,ph);GR.push(bx,bz,0)}}
     GI.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4);
    }else{
     // Brizna larga arqueada (16–40 cm): cintas con cuerpo para formar masa densa
     const h=alt*(.56+.68*hr()),w0=.024+.016*hr(),arch=.58+.68*hr(),droop=.22+.28*hr(),VS=[0,.48,1];
     for(let s=0;s<VS.length;s++){const v=VS[s],bend=arch*v*v,py=by+h*(v-droop*v*v*v),px=bx+dx*h*bend,pz=bz+dz*h*bend,w=w0*(1-Math.pow(v,1.40))*.5;
      if(s<VS.length-1){GP.push(px-sx*w,py,pz-sz*w,px+sx*w,py,pz+sz*w);GG.push(v,h,tag,ph,v,h,tag,ph);GR.push(bx,bz,-1,bx,bz,1)}
      else{GP.push(px,py,pz);GG.push(1,h,tag,ph);GR.push(bx,bz,0)}}
     GI.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4);
    }}}
  const gH=new T.BufferGeometry();gH.setAttribute('position',new T.Float32BufferAttribute(GP,3));gH.setAttribute('aG',new T.Float32BufferAttribute(GG,4));gH.setAttribute('aR',new T.Float32BufferAttribute(GR,3));gH.setIndex(GI);gH.computeBoundingSphere();gH.boundingSphere.radius+=2.0;
  const mHC=pinta({},`attribute vec4 aG;attribute vec3 aR;varying vec3 vW;varying vec4 vG;varying float vS;
   void main(){float v=aG.x,h=aG.y,tp=floor(aG.z*.5+.01),ph=aG.w,ra=racha(aR.xy);
   vec2 vPerp=vec2(-VI.y,VI.x);
   float ola1=sin(dot(aR.xy,VI)*.52-t*2.10)*.5+.5;
   float ola2=sin(dot(aR.xy,VI)*.24+dot(aR.xy,vPerp)*.34-t*1.25)*.5+.5;
   float grupo=(.18+.62*ola1*(.50+.50*ola2)+.42*ra);
   float br=grupo*(.88+.12*sin(t*(2.4+ph*1.3)+ph*6.283))+.07*sin(t*6.4+ph*31.)*ra;
   float lat=sin(dot(aR.xy,vPerp)*.45-t*1.45+ph*2.2)*.18*grupo;
   float kTp=tp>1.5?.42:tp>.5?1.26:1.0;
   vec3 p=position;float v2=v*v;
   p.xz+=(VI*br+vPerp*lat)*(h*.96*kTp*v2);
   p.y-=abs(br)*h*.24*kTp*v2;
   vW=p;vG=aG;vS=aR.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   `varying vec3 vW;varying vec4 vG;varying float vS;
   void main(){float v=vG.x,tp=floor(vG.z*.5+.01),dry=vG.z-tp*2.,ph=vG.w;
   vec3 c;
   if(tp>1.5){
    // Planta baja rastrera: verde oliva oscuro y frondoso que tapa la tierra
    vec3 rB=vec3(.036,.054,.016),mB=mix(vec3(.115,.160,.044),vec3(.170,.200,.062),ph),tB=mix(vec3(.25,.275,.085),vec3(.34,.31,.11),ph);
    c=mix(rB,mB,smoothstep(0.,.48,v));c=mix(c,tB,smoothstep(.46,1.,v));
    c=mix(c,vec3(.29,.22,.092),smoothstep(.60,.92,dry)*.65);
   }else if(tp>.5){
    // Espiga seca alta: tallo paja y penacho dorado luminoso al sol
    vec3 sR=vec3(.18,.14,.055),sM=vec3(.50,.39,.15),sE=mix(vec3(.78,.64,.28),vec3(.92,.78,.36),ph);
    c=mix(sR,sM,smoothstep(0.,.54,v));c=mix(c,sE,smoothstep(.52,.82,v));
   }else{
    // Brizna larga: base oscura de sombra, medio verde oliva cálido y punta dorada
    vec3 gRoot=vec3(.034,.052,.015),gMid=mix(vec3(.150,.215,.050),vec3(.230,.275,.074),ph),gTip=mix(vec3(.48,.43,.15),vec3(.64,.54,.21),ph);
    vec3 cG=mix(gRoot,gMid,smoothstep(0.,.44,v));cG=mix(cG,gTip,smoothstep(.42,1.,v));
    vec3 dRoot=vec3(.20,.145,.058),dTip=mix(vec3(.58,.47,.20),vec3(.72,.60,.27),ph);
    vec3 cD=mix(dRoot,dTip,smoothstep(.06,1.,v));
    c=mix(cG,cD,smoothstep(.55,.82,dry)+v*v*.24*(1.-step(.75,dry)));
   }
   c*=.84+.26*abs(vS);
   vec2 O=grkO(vW.xz);
   // Sombra oscura en la base para que las matas se apoyen con peso real
   float aoBase=mix(.14,1.,smoothstep(0.,.48,v));
   float ao=aoBase*mix(.54,1.,O.x);
   float so=nube(vW.xz)*grkSol(vW+vec3(0.,.04,0.));
   vec3 vd=normalize(vW-cameraPosition);float tr=pow(max(dot(vd,L),0.),2.5);
   float trK=tp>.5&&tp<1.5?1.70:tp>1.5?.48:1.30;
   vec3 ciW=mix(cCie,vec3(.90,.69,.49)*dot(cCie,vec3(.333)),.50);
   vec3 col=c*ao*(ciW*(.70+.40*v)+cReb*(.74+.48*(1.-v))+cSol*so*(.36+.36*v+trK*tr*v));
   gl_FragColor=vec4(aire(col,vW),1.);`,{side:2});
  const oH=new T.Mesh(gH,mHC);oH.frustumCulled=true;oH.matrixAutoUpdate=false;oH.userData.verde=3;e.add(oH);mias.push(oH)}
 // ── una sola sombra, quieta, y el rincón del suelo ──
 const huChecks=(PU.HUECOS_CALLE||[]).map(([u,v,r])=>`{float hd_=length(vec2(gu_-${u.toFixed(2)},gv_-${v.toFixed(2)}))/(${r.toFixed(2)}*(.88+.24*gM_));colS_*=mix(1.,.44,smoothstep(1.04,.48,hd_));colS_*=1.-.36*smoothstep(1.12,.90,hd_)*smoothstep(.55,.84,hd_);}`).join('');
 const stSoil=huChecks?`{vec2 dq_=P-vec2(530.,88.);float gu_=dot(dq_,vec2(-.741536,-.670913)),gv_=dot(dq_,vec2(.670913,-.741536)),ge_=4.5+6.*sin((gu_-58.)*.052),gd_=abs(gv_-ge_);float gM_=texture2D(tL,P*.62+.41).r,guN_=gu_+(gM_-.5)*1.5+(n1-.5)*.75;float mC_=smoothstep(52.8,57.2,guN_)*smoothstep(84.2,79.8,guN_)*smoothstep(3.58,2.82,gd_);if(mC_>.001){float gF_=texture2D(tL,P*3.8+.17).r,gP_=texture2D(tL,P*9.6+.63).g,gP2_=texture2D(tL,P*16.5+.19).r,gL_=texture2D(tL,P*6.4+vec2(.31,.77)).g;vec3 dTi_=losa_(tTi,P,1.15,smoothstep(.40,.60,n2));float cen_=smoothstep(1.22,.22,gd_),mar_=smoothstep(1.38,2.42,gd_),pieM_=smoothstep(1.92,2.78,gd_);vec3 cPolvo_=mix(vec3(.41,.325,.215),vec3(.50,.405,.275),gM_*.5+gF_*.5);vec3 cTierra_=mix(vec3(.23,.17,.108),vec3(.31,.235,.15),gF_*.55+n1*.45);vec3 cHum_=mix(vec3(.095,.072,.046),vec3(.145,.11,.072),gM_*.5+gF_*.5);vec3 colS_=mix(cTierra_,cPolvo_,cen_*.82+smoothstep(.58,.82,gM_)*.30);colS_=mix(colS_,cHum_,mar_);colS_=mix(colS_,cPolvo_*.78,smoothstep(1.80,2.55,gd_)*smoothstep(.52,.78,gM_)*.42);float grava_=max(smoothstep(.65,.84,gP_)*.44,smoothstep(.72,.88,gP2_)*.34);colS_=mix(colS_,vec3(.52,.45,.34),grava_*(1.-pieM_*.35));float hoja_=smoothstep(.68,.84,gL_)*smoothstep(.42,.68,gF_)*smoothstep(1.45,2.52,gd_);colS_=mix(colS_,mix(vec3(.38,.23,.09),vec3(.54,.39,.16),gP_),hoja_*.65);colS_*=1.-.34*smoothstep(.30,.12,gF_);colS_*=1.-.38*smoothstep(2.08,2.72,gd_)*smoothstep(.28,.62,gM_);colS_=mix(colS_,vec3(.085,.115,.046)*(.7+.5*gF_),smoothstep(2.12,2.80,gd_)*smoothstep(.38,.66,gM_)*.52);${huChecks}float kD_=smoothstep(26.,5.,ds);vec3 N2_=normalize(N-vec3(dTi_.x,0.,dTi_.y)*1.38*kD_);vec3 ciS_=mix(cCie,vec3(.92,.66,.44)*dot(cCie,vec3(.333)),.58);vec3 luzS_=ciS_*(.50+.50*N2_.y)+cReb*(.62+.95*(1.-N2_.y))+cSol*so*max(dot(N2_,L)*.92+.08,0.)*1.25;vec3 aoS_=mix(vec3(.40,.34,.29),vec3(1.),k_);o=mix(o,colS_*mix(1.,.44+1.12*dTi_.z,kD_)*luzS_*aoS_,mC_);}}`:'';
 const cambia=(m)=>{if(!m?.fragmentShader||m.userData.gk||!m.fragmentShader.includes('float solEm(vec2 P,float h,float nu){'))return;m.userData.gk=1;Object.assign(m.uniforms,U);const p=s=>s.includes('float solEm(vec2 P,float h,float nu){')?s.replace('uniform float t,rf;',GLSL+'uniform float t,rf;').replace('float solEm(vec2 P,float h,float nu){','float solEm_(vec2 P,float h,float nu){').replace('float solEn(vec2 P,float h){','float solEm(vec2 P,float h,float nu){float a=solEm_(P,h,nu);return a>.01?a*grkSol(vec3(P.x,mapa(P).r+h+.05,P.y)):a;}\nfloat solEn(vec2 P,float h){'):s;m.vertexShader=p(m.vertexShader);m.fragmentShader=p(m.fragmentShader);if(m.fragmentShader.includes('uniform sampler2D tZ')){m.fragmentShader=m.fragmentShader.replace('gl_FragColor=vec4(aire(o,w),1.);','{float k_=grkO(P).x;float z_=smoothstep(105.,80.,distance(P,gB.xy+vec2(150.,-150.)));{float st=smoothstep(.94,.76,normalize(nn).y)*smoothstep(112.,94.,distance(P,vec2(530.,88.))),es_=smoothstep(.35,.68,.5+.5*sin(w.y*2.4+n2*5.5));vec3 rk_=mix(vec3(.29,.265,.225),vec3(.22,.205,.165),es_),al_=mix(rk_,vec3(.17,.185,.105),smoothstep(.42,.62,n2*.5+n1*.5))*(.58+.58*n4);o=mix(o,al_*luz,st*.80);}float ol_=smoothstep(68.,40.,distance(P,vec2(509.,-48.))),nar_=smoothstep(.02,.14,o.r-o.g*1.12)*ol_;o=mix(o,o*vec3(.64,.90,.54),nar_*.82);o*=mix(vec3(.30,.33,.42),vec3(1.),k_)*mix(vec3(1.),vec3(.80,1.0,.90),z_*max(ca,.35));'+stSoil+'}gl_FragColor=vec4(aire(o,w),1.);');m.userData.suelo=1}m.needsUpdate=true};
 const todos=()=>e.traverse(o=>{for(const m of[o.material].flat())cambia(m)});
 const dep=new T.ShaderMaterial({side:2,vertexShader:'varying float y;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\ny=p.y;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying float y;void main(){gl_FragColor=vec4(y,0.,0.,1.);}'}),depH=new T.ShaderMaterial({side:2,uniforms:{tQ:mH.uniforms.tQ},vertexShader:'varying vec2 u;varying float y;void main(){u=uv;y=position.y;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D tQ;varying vec2 u;varying float y;void main(){if(texture2D(tQ,u).g<.42)discard;gl_FragColor=vec4(y,0.,0.,1.);}'});
 const hornea=r=>{const L=W.L.value,vis=[],mio=new Set(mias),su=[];e.traverse(o=>{if(!o.isMesh&&!o.isPoints)return;const s=o.material?.userData?.suelo;if(s)su.push(o);if(!mio.has(o)&&!s&&o.visible){vis.push(o);o.visible=false}});const mats=new Map(),pon=(o,m)=>{mats.set(o,o.material);o.material=m};
  for(const o of mias){if(o.userData.verde===3){o.visible=false;continue}pon(o,o.userData.verde===2?depH:dep)}for(const o of su)pon(o,dep);const R0=r.getRenderTarget(),au=r.autoClear,tm=r.toneMapping;r.toneMapping=0;r.autoClear=true;const fo=e.fog,bg=e.background;e.fog=null;e.background=null;
  const mapaS=(c,R,N,al)=>{const cam=new T.OrthographicCamera(-R,R,R*al,-R*al,1,700),P=new T.Vector3(...c);cam.position.copy(P).addScaledVector(L,300);cam.lookAt(P);cam.updateMatrixWorld();cam.updateProjectionMatrix();const rt=new T.WebGLRenderTarget(N,N,{depthTexture:new T.DepthTexture(N,N,T.UnsignedIntType)});rt.depthTexture.compareFunction=T.LessEqualCompare;rt.depthTexture.minFilter=rt.depthTexture.magFilter=T.LinearFilter;r.setRenderTarget(rt);r.clear();r.render(e,cam);return[rt.depthTexture,new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse)]};
  const c1=F.xz(40,8),c2=F.xz(25,15);let q=mapaS([c1[0],14,c1[1]],62,4096,.8);U.gS1.value=q[0];U.gM1.value.copy(q[1]);q=mapaS([c2[0],14,c2[1]],165,4096,.6);U.gS2.value=q[0];U.gM2.value.copy(q[1]);
  // desde arriba: cuánto cielo tapa lo que hay alrededor
  const R=150,cam=new T.OrthographicCamera(-R,R,R,-R,1,400),N=2048;cam.position.set(c2[0],200,c2[1]);cam.up.set(0,0,-1);cam.lookAt(c2[0],0,c2[1]);cam.updateMatrixWorld();const op={type:T.FloatType,format:T.RGBAFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter},ra=new T.WebGLRenderTarget(N,N,op),rb=new T.WebGLRenderTarget(N,N,op),rc=new T.WebGLRenderTarget(N,N,{...op,minFilter:T.LinearFilter,magFilter:T.LinearFilter,type:T.HalfFloatType});
  for(const o of mias)if(o.userData.verde)o.visible=false;r.setRenderTarget(ra);r.setClearColor(0,1);r.clear();r.render(e,cam);for(const o of mias)o.visible=false;r.setRenderTarget(rb);r.clear();r.render(e,cam);for(const o of mias)o.visible=true;
  const qd=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{a:{value:ra.texture},b:{value:rb.texture}},depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D a,b;void main(){float g=texture2D(b,u).r,s=0.,n=0.;for(int i=0;i<16;i++){float t=float(i)*.3927+.2,m=0.;for(int j=0;j<7;j++){float d=.16*pow(1.75,float(j));vec2 q=u+vec2(cos(t),sin(t))*d/${(2*R).toFixed(1)};float h=texture2D(a,q).r-g-.03;m=max(m,h/sqrt(h*h+d*d));}s+=1.-m;n+=1.;}gl_FragColor=vec4(pow(s/n,.85),g,0.,1.);}`})),e2=new T.Scene();qd.frustumCulled=false;e2.add(qd);r.setRenderTarget(rc);r.render(e2,cam);U.gO.value=rc.texture;U.gB.value.set(c2[0]-R,c2[1]+R,1/(2*R),-1/(2*R));
  for(const[o,m]of mats)o.material=m;for(const o of vis)o.visible=true;r.setRenderTarget(R0);r.autoClear=au;r.toneMapping=tm;e.fog=fo;e.background=bg;U.gK.value=1};
 let hecho=0;const c=new T.Vector3(),fr=new T.Frustum();
 window.GRK={U,mias,IDX,reparte(cam,todo){cam.updateMatrixWorld();fr.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));let tri=0,ll=0,k_=cam.fov/55;for(const o of mias){const d=o.userData;if(d.verde){if(!todo&&o.frustumCulled&&o.geometry.boundingSphere&&!fr.intersectsSphere(o.geometry.boundingSphere))continue;tri+=o.geometry.index.count/3;ll++;continue}let n=0;for(const g of d.G){const D=Math.hypot(g.x-cam.position.x,g.y-cam.position.y,g.z-cam.position.z)*k_,le=D-g.r*.5>28;if(!todo&&d.n!=='tapa'){if(le!==(d.f==='_l'))continue;c.set(g.x,g.y,g.z);if(!fr.intersectsSphere(new T.Sphere(c,g.r+1)))continue}else if(todo&&d.f==='_l')continue;o.setMatrixAt(n,g.M);d.at.setXYZW(n,...g.t);n++}o.count=n;o.visible=n>0;o.instanceMatrix.needsUpdate=true;d.at.needsUpdate=true;tri+=n*d.tri;if(n)ll++}return{piezas:tri|0,dibujos:ll}},
  pon(){const M=window.M;if(!hecho){hecho=1;todos();this.reparte(M.cam,1);hornea(M.r)}const r=this.reparte(M.cam);console.log('GRK '+JSON.stringify(r));return r}};
 todos();console.log('griego',mias.length,((performance.now()-t0)/1000).toFixed(1)+'s')}
