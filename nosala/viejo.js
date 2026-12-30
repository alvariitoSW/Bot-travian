// El viejo remero egipcio que se sienta a tu fuego. Su cuerpo se hornea en horno/viejo (MakeHuman, CC0); aquí se viste de huesos, le alumbra la hoguera por dentro
// de la piel, y mueve la boca con la voz y los ojos hacia donde haga falta.
import * as T from 'three';import {abre} from './datos.js';
const {sin,cos,atan2,exp,min,max,hypot,PI}=Math,V=T.Vector3,ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
/** M = lo que devuelve la loma; lee = lector de archivos */
export async function viejo(M,lee){{const p=M.previo?.viejo;if(p){delete M.previo.viejo;return p}}/* ya estaba hecho (atrezo.js) */const D=await abre(lee,'viejo'),nh=D.nh,Mz=new Float32Array(nh*12),{conPiel,fondo,tHue}=M.piel,tex=tHue(nh*3),o=new T.Group(),J=D.ind.junta,W=M.W,alt=M.alt;
 const foto=async(f,s)=>{const im=await createImageBitmap(new Blob([await lee('viejo'+f+'.webp')],{type:'image/webp'}),{imageOrientation:'none',colorSpaceConversion:'none',premultiplyAlpha:'none'}),t=new T.Texture(im);t.flipY=false;t.anisotropy=8;t.generateMipmaps=true;if(s)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t},[c,n]=await Promise.all([foto('_c',true),foto('_n',false)]);
 const un={fg:W.fg||{value:[new T.Vector4(),new T.Vector4()]},t:W.t||{value:0},ra:{value:.2},vi:{value:new T.Vector3()},br:{value:0}};
 const vivo=s=>{Object.assign(s.uniforms,{fgV:un.fg,tV:un.t,raV:un.ra,viV:un.vi});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aQ;varying vec4 vQ;varying vec3 vMu;uniform float tV,raV;uniform vec3 viV;')
   // la manta: el mismo viento que la hierba, más cuanto más cuelga
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=aQ;').replace('#include <project_vertex>','{float k=aQ.w,q=position.x*7.+position.y*9.-position.z*6.;transformed+=k*(viV*(.004+.022*raV)*(.6+.8*sin(tV*2.3+q*.6))+vec3(.0022,.0014,.0022)*(1.+3.*raV)*sin(tV*5.1+q*2.1));}\n#include <project_vertex>').replace('#include <fog_vertex>','#include <fog_vertex>\nvMu=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vQ;varying vec3 vMu;uniform vec4 fgV[2];')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vQ.y,.05,1.);\nif(vQ.z>.5)roughnessFactor=mix(.60,.80,smoothstep(.015,.16,dot(diffuseColor.rgb,vec3(.333))));').replace('#include <metalnessmap_fragment>','float metalnessFactor=0.;')
   // el hueco de la boca, y la piel vista por dentro: negro, sin brillo ninguno
   .replace('#include <opaque_fragment>','if(vQ.z>.5&&vQ.x<.5)outgoingLight*=gl_FrontFacing?smoothstep(.01,.06,vColor.g):0.;\n#include <opaque_fragment>')
   // la luz de la hoguera es tan naranja que se come los colores: aquí entra un poco más blanca
   .replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace('getPointLightInfo( pointLight, geometryPosition, directLight );','getPointLightInfo( pointLight, geometryPosition, directLight );\ndirectLight.color=mix(directLight.color,vec3(dot(directLight.color,vec3(.52,.42,.06))),.34);'))
   // la piel deja pasar la luz del fuego: donde la sombra empieza, se pone roja; y el canto coge el color de la tarde o de la luna
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{vec3 Vb=normalize(vViewPosition);float bo=pow(1.-clamp(dot(normal,Vb),0.,1.),3.5),ao=vColor.g;
 for(int i=0;i<2;i++){vec3 L=fgV[i].xyz-vMu;float d2=dot(L,L);L=normalize((viewMatrix*vec4(L,0.)).xyz);float q=dot(normal,L),en=max(0.,(q+.50)/1.50)-max(0.,q);totalEmissiveRadiance+=vQ.z*diffuseColor.rgb*vec3(1.,.34,.15)*en*fgV[i].w*3.4/(1.+d2)*(.35+.65*ao);
  // brillo mojado del ojo: una llama pequeña
  if(vQ.x>.5){vec3 H=normalize(L+Vb);totalEmissiveRadiance+=vec3(1.,.62,.28)*pow(max(0.,dot(normal,H)),320.)*fgV[i].w*1.5/(1.+.4*d2);}}
 totalEmissiveRadiance+=diffuseColor.rgb*bo*ao*${M.noche?'vec3(.10,.15,.26)':'vec3(.42,.22,.12)'};}`)};
 const mt=new T.MeshStandardMaterial({map:c,normalMap:n,normalScale:new T.Vector2(1.1,1.1),vertexColors:true,roughness:1,metalness:0,envMapIntensity:.8,side:2}),g=D.geo('viejo'),ma=new T.Mesh(g,conPiel(mt,'viejo',tex,{f:vivo}));ma.frustumCulled=false;ma.castShadow=ma.receiveShadow=true;ma.customDepthMaterial=fondo(tex);o.add(ma);
 // la sombra que echa en el suelo: oscuro debajo, y larga hacia el lado contrario del fuego
 const gs=new T.PlaneGeometry(3.4,3.4,14,14).rotateX(-PI/2),ms=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.MultiplyBlending,premultipliedAlpha:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,uniforms:{f:un.br,di:{value:new T.Vector2(0,-1)}},vertexShader:'varying vec2 u;void main(){u=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 u;uniform float f;uniform vec2 di;void main(){vec2 q=u-vec2(0.,.08);float a=.80*exp(-dot(q*vec2(1.5,1.7),q*vec2(1.5,1.7))*2.3);float l=dot(u,di),w=abs(dot(u,vec2(-di.y,di.x)));float s=f*.62*smoothstep(-.1,.25,l)*(1.-smoothstep(.5,1.65,l))*(1.-smoothstep(.22+.22*l,.52+.42*l,w));float k=1.-max(a,s);k=mix(1.,k,1.-smoothstep(1.3,1.7,length(u)));gl_FragColor=vec4(vec3(k),1.);}'}),som=new T.Mesh(gs,ms);som.frustumCulled=false;som.renderOrder=1;M.e.add(o,som);o.visible=som.visible=false;
 // ---- movimientos ----
 const pistas=[],hi=[];for(let i=0;i<nh;i++){hi[i]=[i];for(let j=i+1;j<nh;j++){let p=j;while(p>i)p=D.ind.padre[p];if(p===i)hi[i].push(j)}}
 const H=k=>D.hueso(k),ca=new V(...D.ind.j.cara).normalize(),ARR0=new V(),LAD=new V(),q=new T.Quaternion(),R=new T.Matrix4(),A=new V(),Bv=new V(),C_=new V(),e=R.elements;LAD.set(...J[H('ojoL')]).sub(A.set(...J[H('ojoR')])).addScaledVector(ca,-LAD.dot(ca)).normalize();ARR0.crossVectors(ca,LAD);
 const sitio=(h,p,s)=>{const i=h*12;return s.set(Mz[i]*p[0]+Mz[i+1]*p[1]+Mz[i+2]*p[2]+Mz[i+3],Mz[i+4]*p[0]+Mz[i+5]*p[1]+Mz[i+6]*p[2]+Mz[i+7],Mz[i+8]*p[0]+Mz[i+9]*p[1]+Mz[i+10]*p[2]+Mz[i+11])},gira_=(h,v,s)=>{const i=h*12;return s.set(Mz[i]*v.x+Mz[i+1]*v.y+Mz[i+2]*v.z,Mz[i+4]*v.x+Mz[i+5]*v.y+Mz[i+6]*v.z,Mz[i+8]*v.x+Mz[i+9]*v.y+Mz[i+10]*v.z)};
 /** gira un hueso y lo que cuelga de él, alrededor de un eje de la cara */
 const tuerce=(h,eje,a)=>{if(Math.abs(a)<1e-4)return;sitio(h,J[h],A);R.makeRotationFromQuaternion(q.setFromAxisAngle(eje,a));for(const b of hi[h]){const i=b*12;for(let c=0;c<4;c++){const x=Mz[i+c]-(c===3?A.x:0),y=Mz[i+4+c]-(c===3?A.y:0),z=Mz[i+8+c]-(c===3?A.z:0);Mz[i+c]=e[0]*x+e[4]*y+e[8]*z+(c===3?A.x:0);Mz[i+4+c]=e[1]*x+e[5]*y+e[9]*z+(c===3?A.y:0);Mz[i+8+c]=e[2]*x+e[6]*y+e[10]*z+(c===3?A.z:0)}}};
 const cab=H('cab'),OJ=[H('ojoL'),H('ojoR')],PA=[H('pasL'),H('pasR')],man=H('man'),DE=[['L',0],['R',2.6]].map(([s,f])=>[H('in1'+s),H('me1'+s),H('an1'+s),f]),CO=[H('comL'),H('comR')],pO=D.ind.j.ojos;let my=0,mp=0,mk=0,bo=0,tl=0;const no=new V(),iw=new T.Matrix4();
 const b={D,o,malla:ma,clip:null,t:0,habla:0,mira:null,
  /** sitúa y mueve. clip: 'sentado' | 'cuenta' | 'se_va'; t = segundo del gesto (o null y sigue solo) */
  pon(dt,{x=0,z=0,y=null,g=0,clip='sentado',t=null,funde=.55}={}){const c=D.clips[clip]||D.clips.sentado;if(b.clip!==clip){b.clip=clip;b.t=0;pistas.push({c,n:clip,w:pistas.length?0:1,t:0,fu:funde})}b.t=t??b.t+dt;tl+=dt;let s=0;const ul=pistas.length-1;
   pistas.forEach((p,i)=>{p.w=i===ul?min(1,p.w+dt/p.fu):max(0,p.w-dt/pistas[ul].fu);p.t=i===ul?b.t:p.t+dt});while(pistas.length>1&&pistas[0].w<=0)pistas.shift();while(pistas.length>4)pistas.shift();Mz.fill(0);for(const p of pistas)s+=p.k=ss(0,1,p.w)+1e-6;
   for(const p of pistas){const c=p.c,bu=D.ind.a[p.n]?.bucle,f=bu?(p.t*c.fps)%c.n:min(c.n-1,max(0,p.t*c.fps)),i=Math.floor(f)%c.n,j=bu?(i+1)%c.n:min(c.n-1,i+1),u=f-Math.floor(f),L=nh*12,a0=bu?(i+c.n-1)%c.n:max(0,i-1),b0=bu?(j+1)%c.n:min(c.n-1,j+1),u2=u*u,u3=u2*u,k=p.k/s,w0=k*(-.5*u3+u2-.5*u),w1=k*(1.5*u3-2.5*u2+1),w2=k*(-1.5*u3+2*u2+.5*u),w3=k*(.5*u3-.5*u2),m=c.M;for(let n=0;n<L;n++)Mz[n]+=w0*m[a0*L+n]+w1*m[i*L+n]+w2*m[j*L+n]+w3*m[b0*L+n]}
   // se sienta con el suelo: la loma no es plana
   const Y=y??alt(x,z)-.012,dx=(alt(x+.45,z)-alt(x-.45,z))/.9,dz=(alt(x,z+.45)-alt(x,z-.45))/.9;no.set(-dx*.85,1,-dz*.85).normalize();o.position.set(x,Y,z);o.quaternion.setFromUnitVectors(A.set(0,1,0),no).multiply(q.setFromAxisAngle(A,g));o.updateMatrixWorld();
   // la cabeza y los ojos buscan a quien haga falta
   let ob=0;if(b.mira){iw.copy(o.matrixWorld).invert();C_.copy(b.mira).applyMatrix4(iw).sub(sitio(cab,pO,Bv)).normalize();gira_(cab,ca,A);gira_(cab,LAD,Bv);const la=C_.dot(Bv),fr=C_.dot(A);gira_(cab,ARR0,A);const ar=C_.dot(A);ob=1;const yy=max(-.75,min(.75,atan2(la,fr))),pp=max(-.5,min(.5,atan2(ar,hypot(la,fr))));my+=(yy-my)*(1-exp(-dt*5));mp+=(pp-mp)*(1-exp(-dt*5))}mk+=(ob-mk)*(1-exp(-dt*3.2));
   if(mk>.004){const hy=my*.62*mk,hp=mp*.62*mk;gira_(cab,ARR0,Bv);tuerce(cab,Bv.normalize(),hy);gira_(cab,LAD,Bv);tuerce(cab,Bv.normalize(),-hp);for(const h of OJ){gira_(cab,ARR0,Bv);tuerce(h,Bv.normalize(),my*.38*mk);gira_(cab,LAD,Bv);tuerce(h,Bv.normalize(),-(mp*.38-.10)*mk)}gira_(cab,LAD,Bv);for(const h of PA)tuerce(h,Bv.normalize(),-.10*mk)}
   // los dedos no se quedan nunca quietos del todo, ni cuando la mano espera en el aire
   for(const[a,m,n,f]of DE){sitio(n,J[n],C_).sub(sitio(a,J[a],Bv)).normalize();const k=.075*sin(tl*.83+f)*(.6+.4*sin(tl*.31+f));tuerce(a,C_,k);tuerce(m,C_,k*.7*sin(tl*1.1+f*2)+k*.4);tuerce(n,C_,.075*sin(tl*.71+f+2.1))}
   // la boca va con la voz
   bo+=(max(0,b.habla)-bo)*(1-exp(-dt*22));gira_(cab,LAD,Bv);Bv.normalize();tuerce(man,Bv,bo*.085);for(const h of CO)tuerce(h,Bv,bo*.03);
   tex.image.data.set(Mz);tex.needsUpdate=true;
   const ra=M.racha?.(x,z)??M.frente?.(x,z)??.2;un.ra.value+=((+ra||0)-un.ra.value)*(1-exp(-dt*3));const VI=M.VIE||[1,0],cg=cos(g),sg=sin(g);un.vi.value.set(VI[0]*cg-VI[1]*sg,0,VI[0]*sg+VI[1]*cg);
   // sombra: el suelo de debajo, y el fuego si lo hay
   if(som.position.x!==x||som.position.z!==z||som.rotation.y!==g){som.position.set(x,0,z);som.rotation.y=g;const P=gs.attributes.position;for(let i=0;i<P.count;i++){const a=P.getX(i),d=P.getZ(i);P.setY(i,alt(x+a*cg+d*sg,z-a*sg+d*cg)+.012)}P.needsUpdate=true}
   const f=un.fg.value[0],fx=x-f.x,fz=z-f.z,d=hypot(fx,fz)||1;un.br.value=min(1,f.w)*exp(-max(0,d-2)*.4);ms.uniforms.di.value.set((fx*cg-fz*sg)/d,(fx*sg+fz*cg)/d);o.visible=som.visible=true;return b},
  /** sitio de un hueso en el mundo, o de un punto en reposo pegado a él */
  donde(h,p,s=new V()){return sitio(H(h),p||J[H(h)],s).applyMatrix4(o.matrixWorld)},
  /** el entrecejo y hacia dónde mira la cara, en el mundo */
  cara(){const p=sitio(cab,pO,new V()).applyMatrix4(o.matrixWorld),d=gira_(cab,ca,new V()).transformDirection(o.matrixWorld);return{p,d}},
  ve(si){o.visible=som.visible=si},
  tira(){o.removeFromParent();som.removeFromParent();g.dispose();gs.dispose();mt.dispose();ms.dispose();c.dispose();n.dispose();tex.dispose()}};
 return b}
