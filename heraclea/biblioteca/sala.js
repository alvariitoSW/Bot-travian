// La sala en 3D: piedra, luz ya cocida, cielo, agua y cuadros. Se da a crea({sitio}) del motor de Nosala, que pone los cuerpos.
import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {usa} from '../../nosala/terreno.js';
const V=T.Vector3,X=8,Z=12;
export const alt=(x,z)=>z<-Z+2.1&&Math.abs(x)<4.2?.44:z<-Z+2.6&&Math.abs(x)<4.6?.22:0;
const COLS=[];for(const l of[-1,1])for(const z of[-5.5,-5.5/3,5.5/3,5.5])COLS.push([l*3.2,z,.42]);for(const l of[-1,1])for(const z of[-3.67,0,3.67])COLS.push([l*3.2,z,.5]);for(const l of[-1,1])COLS.push([l*2.75,-6.35,.42],[l*2.75,6.35,.42],[l*3.4,Z-.75,.5],[l*5.6,-Z+1,.45]);
/** ¿hay algo ahí? r: lo que ocupa quien anda */
export const ocupa=(x,z,r=.22)=>{if(Math.abs(x)>X-.28-r||z<-Z+.35+r)return true;if(z>Z-.5&&Math.abs(x)>1.9-r||z>Z+3.4)return true;if(Math.abs(x)<2.32+r&&Math.abs(z)<3.72+r)return true;for(const[a,b,c]of COLS)if((x-a)**2+(z-b)**2<(c+r)**2)return true;return false};
/** una columna entre la cámara y tú */
export const columna=(x,z)=>COLS.slice(0,8).some(([a,b])=>(x-a)**2+(z-b)**2<.2);
export const LIBRE={ocupa:(x,z)=>ocupa(x,z,.12),fuera:(x,z)=>Math.abs(x)>X||z<-Z||z>Z+4,alto:()=>0};
// ---------- por dónde ir ----------
/** busca caminos en una sala: ocupa(x,z,r), media anchura X, y de z0 a z1 */
export const rutas=(ocupa,X,z0,z1)=>{const C=.2,Z=-z0,NX=Math.round(2*X/C)+1,NZ=Math.round((z1-z0)/C),i_=(x,z)=>[Math.round((x+X)/C),Math.round((z+Z)/C)],p_=(i,j)=>[i*C-X,j*C-Z];let G=null;
const libre=(i,j)=>i>=0&&j>=0&&i<NX&&j<NZ&&!G[j*NX+i];
const recta=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/.1);for(let k=0;k<=n;k++)if(ocupa(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,.2))return false;return true};
return function camino(ax,az,bx,bz){if(!G){G=new Uint8Array(NX*NZ);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)G[j*NX+i]=ocupa(...p_(i,j),.24)?1:0}
 const cerca=(x,z)=>{let[i,j]=i_(x,z);if(libre(i,j))return[i,j];let m=null,d=1e9;for(let b=-14;b<=14;b++)for(let a=-14;a<=14;a++)if(libre(i+a,j+b)&&a*a+b*b<d){d=a*a+b*b;m=[i+a,j+b]}return m},s=cerca(ax,az),t=cerca(bx,bz);if(!s||!t)return[];
 const g=new Float32Array(NX*NZ).fill(1e9),de=new Int32Array(NX*NZ).fill(-1),Q=[[0,s[0],s[1]]];g[s[1]*NX+s[0]]=0;
 while(Q.length){let m=0;for(let k=1;k<Q.length;k++)if(Q[k][0]<Q[m][0])m=k;const[,i,j]=Q[m];Q[m]=Q[Q.length-1];Q.pop();if(i===t[0]&&j===t[1])break;const c=j*NX+i;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b||!libre(i+a,j+b)||a&&b&&(!libre(i+a,j)||!libre(i,j+b)))continue;const n=(j+b)*NX+i+a,v=g[c]+Math.hypot(a,b);if(v<g[n]-1e-4){g[n]=v;de[n]=c;Q.push([v+Math.hypot(t[0]-i-a,t[1]-j-b),i+a,j+b])}}}
 let k=t[1]*NX+t[0];if(de[k]<0&&k!==s[1]*NX+s[0])return[];const L=[];while(k>=0){L.push(p_(k%NX,k/NX|0));k=de[k]}L.reverse();const o=[[ax,az]];let a=0;while(a<L.length-1){let b=L.length-1;while(b>a+1&&!recta(o[o.length-1],L[b]))b--;o.push(L[b]);a=b}const f=o[o.length-1];if(!ocupa(bx,bz,.2)&&recta(f,[bx,bz]))o.push([bx,bz]);return o.slice(1)}};
export const camino=rutas(ocupa,X,-Z,Z+4);
// ---------- la sala ----------
const LUZ_K=4,VER_K=3.9;
/** otra sala con la misma piedra: obra = carpeta de su malla y su luz, alto = su suelo, agua = si hay alberca, claro = el hueco del techo [x, z, media anchura, medio fondo, alto], dos = caras por los dos lados */
export const sala=(dir,{obra=dir,alto=alt,agua:conAgua=true,claro=[0,0,3,5.5,5.4],colores={},dos=false,claridad=1,cielo:sCielo=null,nombres={}}={})=>Object.assign(async({r,e,cam,U,prep,sueltos,soldado,sol,clave,hemi,aniso,piel,D})=>{usa(alto);e.fog=null;
 const cg=new T.TextureLoader(),tx=(f,rep=1,de=dir)=>cg.loadAsync(de+(nombres[f]||f)+'.webp').then(t=>{t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/rep,1/rep);t.anisotropy=aniso;return t}),
  [glb,luz,suelo,muro,marmol,madera,greca]=await Promise.all([new GLTFLoader().loadAsync(obra+'sala.glb'),tx('luz',1,obra),tx('suelo',3.2),tx('muro',3),tx('marmol',2),tx('madera',1.6),tx('greca',.24)]);luz.channel=1;luz.wrapS=luz.wrapT=T.ClampToEdgeWrapping;luz.flipY=false;luz.needsUpdate=true;
 const MA={suelo:{map:suelo,brillo:.34},muro:{map:muro},marmol:{map:marmol,brillo:.12},madera:{map:madera},greca:{map:greca},teja:{color:'#b5552f',map:muro},oro:{color:'#e0a94c',brillo:.5},rojo:{color:'#8d3324',map:muro},turquesa:{color:'#1f8f8c',map:muro},techo:{color:'#a77f52',map:madera}},CL=claro.map(v=>v.toFixed(2));for(const k in colores)MA[k]={map:muro,...MA[k],color:colores[k]};const at={t:U.t};
 // el brillo de la piedra pulida: el cielo que entra por el hueco, visto de refilón
 const brilla=(m,k)=>{m.onBeforeCompile=s=>{s.uniforms.bK={value:k};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP,wN;').replace('#include <project_vertex>','#include <project_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;wN=mat3(modelMatrix)*normal;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wP,wN;uniform float bK;').replace('#include <opaque_fragment>',`{vec3 v=normalize(wP-cameraPosition),n=normalize(wN);vec3 q=reflect(v,n);float f=pow(1.-abs(dot(v,n)),3.)*.9+.05;float s=0.;if(q.y>.02){vec2 h=wP.xz+q.xz*(${CL[4]}-wP.y)/q.y-vec2(${CL[0]},${CL[1]});s=smoothstep(${CL[2]}+.6,${CL[2]}-.6,abs(h.x))*smoothstep(${CL[3]}+.7,${CL[3]}-.7,abs(h.y));}vec3 c=mix(vec3(.30,.20,.12),vec3(1.05,1.25,1.4),s);outgoingLight+=c*f*bK;}\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'brilla'+CL};
 glb.scene.updateMatrixWorld(true);const piso=[],mallas=[];glb.scene.traverse(o=>{if(o.isMesh)mallas.push(o)});for(const o of mallas){const n=o.material.name;let m;if(o.geometry.attributes.color){m=new T.MeshBasicMaterial({vertexColors:true,side:2});m.color.setScalar(VER_K*claridad)}else{const q=MA[n]||{};m=new T.MeshBasicMaterial({map:q.map||null,color:q.color||'#fff',lightMap:luz,lightMapIntensity:LUZ_K*claridad*Math.PI});if(q.brillo)brilla(m,q.brillo)}if(dos)m.side=T.DoubleSide;m.name=n;o.material=m;o.matrixAutoUpdate=false;if(n==='suelo')piso.push(o)}e.add(glb.scene);
 // agua de la alberca
 const agua=new T.Mesh(new T.PlaneGeometry(4,6.8).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:at,transparent:true,vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:`#include <common>
varying vec3 w;uniform float t;float h(vec2 p){return sin(p.x*3.1+t*.9)*sin(p.y*2.7-t*.7)+.5*sin(p.x*7.3-t*1.6+p.y*3.)+.35*sin(p.y*11.+t*2.1+p.x*5.);}void main(){vec2 p=w.xz;float e=.02;vec3 n=normalize(vec3((h(p)-h(p+vec2(e,0)))*.6,1.,(h(p)-h(p+vec2(0,e)))*.6));vec3 v=normalize(w-cameraPosition);float f=.06+.94*pow(1.-max(0.,dot(-v,n)),4.);vec3 q=reflect(v,n);vec3 s=mix(vec3(.95,.86,.72),vec3(.45,.75,.98),smoothstep(0.,.7,q.y));float g=pow(max(0.,dot(q,normalize(vec3(.5,1.,.32)))),220.);vec2 c=p*2.+n.xz*3.;float k=pow(.5+.5*sin(c.x*2.+sin(c.y*3.+t))*sin(c.y*2.4+sin(c.x*2.6-t*.8)),5.);vec3 a=mix(vec3(.02,.36,.40),vec3(.18,.78,.76),.45+.35*k);gl_FragColor=vec4(mix(a,s,f)+g*3.,.92);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));agua.position.y=.22;if(conAgua)e.add(agua);
 // cielo y mar
 const cielo=new T.Mesh(new T.SphereGeometry(300,32,20),new T.ShaderMaterial({uniforms:at,side:1,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',fragmentShader:sCielo||`#include <common>
varying vec3 d;uniform float t;float a(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(a(i),a(i+vec2(1,0)),f.x),mix(a(i+vec2(0,1)),a(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,k=.5;for(int i=0;i<5;i++){s+=k*n(p);p=p*2.07+3.1;k*=.5;}return s;}
void main(){vec3 v=normalize(d);vec3 c=mix(vec3(1.05,.92,.76),vec3(.22,.52,.86),pow(clamp(v.y*1.6+.06,0.,1.),.6));if(v.y>0.){vec2 p=v.xz/(v.y+.18)*1.3+t*.004;float q=smoothstep(.50,.80,fb(p));c=mix(c,vec3(1.25,1.18,1.08),q*.85);}else{float y=-v.y;vec2 p=v.xz/y;float o=n(p*vec2(5.,5.)+t*.5)*.5+n(p*vec2(13.,13.)-t*.7)*.5;c=mix(vec3(.10,.55,.60),vec3(.03,.30,.44),smoothstep(0.,.18,y));c=mix(vec3(.75,.86,.84),c,smoothstep(0.,.045,y));c+=.16*smoothstep(.62,.80,o)*smoothstep(.0,.05,y);}gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));cielo.frustumCulled=false;cielo.renderOrder=-1;e.add(cielo);
 // la luz de los cuerpos, que son lo único que no está cocido
 sol.color.set('#ffdcae');clave.color.set('#ffe0b8');hemi.color.set('#dfe9f2');hemi.groundColor.set('#a98660');hemi.intensity=1.5;e.environmentIntensity=.55;clave.intensity=1.1;r.toneMappingExposure=1;
 {const s=sol.shadow;s.mapSize.set(1024,1024);const c=s.camera;c.left=c.bottom=-2.2;c.right=c.top=2.2;c.near=1;c.far=30;c.updateProjectionMatrix()}cam.near=.1;cam.far=600;
 const LS=new V(.50,1,.32).normalize(),alSol=(x,z)=>{const h=claro[4];return Math.abs(x+LS.x/LS.y*h-claro[0])<claro[2]-.1&&Math.abs(z+LS.z/LS.y*h-claro[1])<claro[3]-.3?1:0};let kS=0;
 // sombra blanda bajo los pies
 const gS=new T.PlaneGeometry(1.15,1.15).rotateX(-Math.PI/2),mS=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float r=dot(u,u);float s=.62*exp(-r*5.)*(1.-smoothstep(.6,1.,r));gl_FragColor=vec4(1.-s*vec3(1.,.97,.92),1.);}'}),
  sombra=()=>{const m=new T.Mesh(gS,mS);m.renderOrder=1;e.add(m);return m};
 let t=0;return{r,gl:r.getContext(),e,cam,D,U,T,prep,sueltos,soldado,piel,piso,sombra,aniso,
  dibuja(dt,f){t+=dt;U.t.value=t;kS+=(alSol(f.x,f.z)-kS)*(1-Math.exp(-dt*5));sol.intensity=.5+3.2*kS;sol.target.position.set(f.x,1,f.z);sol.position.copy(sol.target.position).addScaledVector(LS,16);sol.target.updateMatrixWorld();clave.position.set(f.x-2,5,f.z+3);clave.target.position.set(f.x,1,f.z);clave.target.updateMatrixWorld();cam.updateMatrixWorld();r.info.reset();r.render(e,cam)},
  mide(w,h){r.setSize(w,h,false);U.uRes.value.set(1/w,1/h);cam.aspect=w/h;cam.updateProjectionMatrix()}}},{losas:[]});
// ---------- los sitios donde se cuelga algo ----------
/** x,z: centro · n: hacia dónde mira · lado: a qué lado se ponen los agentes (a lo largo de la pared) */
export const HUECOS=(()=>{const H=[{tipo:'pantalla',x:0,y:2.95,z:-Z+.05,w:6.4,h:3.6,g:0,n:[0,1],a:[1,0],lado:1}];for(const z of[9,5.4,1.8,-1.8,-5.4,-9])for(const l of[-1,1])H.push({tipo:'pared',x:l*(X-.05),y:2.08,z,w:2.72,h:1.53,g:-l*Math.PI/2,n:[-l,0],a:[0,l],lado:(z>0?-1:1)*l});return H})();
export const ATRILES=[3.67,0,-3.67].flatMap(z=>[-1,1].map(l=>({tipo:'atril',x:l*3.22,y:1.215,z,l,w:1.16,h:.66,g:l*Math.PI/2,n:[l,0],a:[0,-l],lado:z>0?1*l:-1*l})));
