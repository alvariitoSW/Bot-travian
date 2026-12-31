// Texturas que se pintan una sola vez al cargar: cielo, manchas de la arena y rizos del mar.
import * as T from 'three';
const RUI=`float qh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float qn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(qh(i),qh(i+vec2(1,0)),f.x),mix(qh(i+vec2(0,1)),qh(i+vec2(1,1)),f.x),f.y);}
float qf(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*qn(p);p=p*2.03+1.7;a*=.5;}return s;}
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*vn(p);p=p*2.03+1.7;a*=.5;}return s;}
float pn(vec2 x,float pe,float se){vec2 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,pe)+se,b=mod(i+1.,pe)+se;return mix(mix(qh(a),qh(vec2(b.x,a.y)),f.x),mix(qh(vec2(a.x,b.y)),qh(b),f.x),f.y);}
float pf(vec2 u,float pe,float se){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*pn(u*pe,pe,se);pe*=2.;se+=17.;a*=.5;}return s;}`;
export const NIEBLA=`uniform vec4 nB,nS,nD;vec3 niebla(vec3 d){float s=max(dot(normalize(d.xz+1e-5),nD.xy),0.);float up=exp(-abs(d.y)*7.);return mix(mix(nB.rgb,nS.rgb,pow(s,nS.w)*nD.z),mix(nB.rgb,nS.rgb,up)*mix(1.,.62,smoothstep(0.,.25,-d.y)),nD.w);}`;
// dirección ↔ panorama: el horizonte queda bajo, casi toda la imagen es cielo
export const PANO=`vec2 pano(vec3 d){return vec2(atan(d.z,d.x)*.15915494+.5,(asin(clamp(d.y,-1.,1.))*.63661977+.05)/1.05);}`;
/** pinta hojas con la tarjeta. poco(cede,…): lo mismo, pero espera a su dibujante sin parar nada y pinta a tiras, para una hoja grande mientras se juega */
export function pintor(r){const s=new T.Scene(),c=new T.OrthographicCamera(-1,1,1,-1,0,1),m=new T.Mesh(new T.PlaneGeometry(2,2));m.frustumCulled=false;s.add(m);
 const hoja=(w,h,{mip=true,wx=T.RepeatWrapping,wy=T.ClampToEdgeWrapping,tipo=T.HalfFloatType}={})=>new T.WebGLRenderTarget(w,h,{type:tipo,depthBuffer:false,generateMipmaps:mip,minFilter:mip?T.LinearMipmapLinearFilter:T.LinearFilter,magFilter:T.LinearFilter,wrapS:wx,wrapT:wy}),
  tinta=(fs,un={})=>new T.ShaderMaterial({uniforms:un,vertexShader:'varying vec2 uu;void main(){uu=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 uu;'+RUI+fs,toneMapped:false,depthTest:false}),
  en=(rt,f)=>{const a=r.getRenderTarget();r.setRenderTarget(rt);f();r.setRenderTarget(a)};
 const p=(fs,w,h,o={})=>{const rt=hoja(w,h,o);m.material=tinta(fs,o.un);en(rt,()=>r.render(s,c));m.material.dispose();return rt.texture};
 p.poco=async(cede,fs,w,h,o={})=>{const rt=hoja(w,h,o),t=tinta(fs,o.un),N=Math.max(8,h/32|0),q=rt.texture,mip=q.generateMipmaps;m.material=t;en(rt,()=>r.compile(s,c));if(!cede.no)await cede.a(new Promise(k=>{const f=()=>{const P=r.properties.get(t).currentProgram;!P||P.isReady()?k():setTimeout(f,20)};f()}));
  for(let i=0;i<N;i++){const y=Math.floor(h*i/N);rt.scissorTest=true;rt.scissor.set(0,y,w,Math.ceil(h*(i+1)/N)-y);q.generateMipmaps=mip&&i===N-1;m.material=t;en(rt,()=>r.render(s,c));if(!cede.no)await cede()}rt.scissorTest=false;t.dispose();return q};return p}
const DIR='vec3 d;{float a=(uu.x*2.-1.)*3.14159265,b=(uu.y*1.05-.05)*1.5707963;d=vec3(cos(a)*cos(b),sin(b),sin(a)*cos(b));}';
export const cielo=(p,un,noche,k,w=2048)=>p(NIEBLA+`uniform vec3 L;void main(){${DIR}float mu=max(dot(d,L),0.);vec2 pl=d.xz/(max(d.y,0.)+.16);float nu=smoothstep(.44,.74,fb(vec3(pl*1.15,1.3)))*smoothstep(.0,.18,d.y);`+(noche?
 `vec3 c=mix(vec3(.020,.032,.060),vec3(.006,.010,.024),smoothstep(0.,.7,d.y));vec3 g=d*210.;vec3 ce=floor(g);float e1=h1(ce);vec3 ff=fract(g)-.5;float st=step(.9925,e1)*smoothstep(.34,.0,length(ff))*(.25+.75*fract(e1*917.));c+=vec3(.75,.85,1.)*st*1.1*(1.-nu)*smoothstep(.05,.3,d.y);
 float lu=smoothstep(.99955,.99972,mu);vec3 q3=(d-L)*140.;c+=(vec3(1.35,1.32,1.2)*(.72+.35*fb(q3*1.4)))*lu*(1.-nu*.6);c+=vec3(.30,.36,.46)*(pow(mu,420.)*.55+pow(mu,38.)*.13);c=mix(c,vec3(.020,.027,.042)+vec3(.30,.34,.42)*(pow(mu,26.)*.62+pow(mu,5.)*.045),nu*.9);`
 :`vec3 c=mix(vec3(.40,.34,.34),vec3(.10,.17,.29),smoothstep(0.,.55,d.y));c+=vec3(1.,.50,.22)*(pow(mu,5.)*.30+pow(mu,60.)*.28+pow(mu,1500.)*3.)+vec3(1.,.80,.60)*(pow(mu,520.)*.75+pow(mu,150.)*.10);c=mix(c,mix(vec3(.20,.20,.26),vec3(1.25,.60,.34),pow(mu,3.)),nu*.85);`)
 +`c=mix(c,niebla(d),1.-smoothstep(.0,.16,d.y));gl_FragColor=vec4(c*${k.toFixed(3)},1.);}`,w,w/4,{un});
// manchas de la arena: 64 × 96 m. La cuarta casilla de la segunda es la sombra de contacto de lo que hay apoyado
export const ZONA=[-32,-52,64,96];
const PZ=`vec2 P=vec2(${ZONA[0]}.+uu.x*${ZONA[2]}.,${ZONA[1]}.+uu.y*${ZONA[3]}.);`;
export const arenaA=p=>p(`void main(){${PZ}gl_FragColor=vec4(qf(P*.8),qf(P*.31),qf(P*vec2(.13,.37)+9.)+.05*(qf(P*1.7)-.5),qf(P*.22+3.));}`,1024,1536,{wx:T.MirroredRepeatWrapping,wy:T.MirroredRepeatWrapping});
export const arenaB=(p,tAO)=>p(`uniform sampler2D ao;void main(){${PZ}gl_FragColor=vec4(qf(P*.55)+.19*qn(P*2.1),qf(P*.4+7.),qf(P*.9),texture2D(ao,uu).r);}`,1024,1536,{un:{ao:{value:tAO}},wx:T.MirroredRepeatWrapping,wy:T.MirroredRepeatWrapping});
// losa de ruido que se repite: valor, otro valor y pendiente
export const losa=p=>p('void main(){float e=1./512.;float a=pf(uu,8.,3.);gl_FragColor=vec4(a,pf(uu,8.,71.),(pf(uu+vec2(e,0.),8.,3.)-a)/e/8.,(pf(uu+vec2(0.,e),8.,3.)-a)/e/8.);}',512,512,{wy:T.RepeatWrapping});
// color y relieve de la arena en una sola textura (pendiente x, pendiente z, luz, tono): la mitad de lecturas por punto
export const TINTE='vec3(1.3599,1.0208,0.6193)';
export const arenaS=(p,c,n)=>p('uniform sampler2D c,n;void main(){vec3 a=texture2D(c,uu).rgb;float l=dot(a,vec3(.33333));vec3 t=texture2D(n,uu).xyz;gl_FragColor=vec4(t.xy,sqrt(l),clamp(.5+(a.r/l/1.3599-1.)*2.5,0.,1.));}',1024,1024,{un:{c:{value:c},n:{value:n}},wy:T.RepeatWrapping,tipo:T.UnsignedByteType});
