// Un monstruo en la escena: lee su paquete (datos/<nombre>.json, .bin, _c.webp y _n.webp), lo viste de huesos, pasa de un movimiento a otro y le da su sombra larga.
import * as T from 'three';import {abre} from './datos.js';
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
/** M = lo que devuelve la loma; lee = lector de archivos */
export async function bicho(M,lee,nombre,{ancho=3.2,alto=6}={}){
 const D=await abre(lee,nombre),nh=D.nh,Mz=new Float32Array(nh*12),{conPiel,tHue}=M.piel,tex=tHue(nh*3),o=new T.Group();
 const foto=async(f,s)=>{const im=await createImageBitmap(new Blob([await lee(nombre+f+'.webp')],{type:'image/webp'}),{imageOrientation:'none',colorSpaceConversion:'none',premultiplyAlpha:'none'}),t=new T.Texture(im);t.flipY=false;t.anisotropy=4;t.generateMipmaps=true;if(s)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};
 const[c,n]=await Promise.all([foto('_c',true),foto('_n',false)]),W=M.W,un={kS:{value:1},ojoB:{value:new T.Vector4()}};
 // el color de vértice es la sombra de los pliegues; aQ dice qué es metal, qué áspero y qué cuelga
 const vivo=s=>{Object.assign(s.uniforms,{tS2:W.tS2,mS2:W.mS2},un);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aQ;varying vec4 vQ;varying vec3 vMu;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=aQ;').replace('#include <fog_vertex>','#include <fog_vertex>\nvMu=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vQ;varying vec3 vMu;uniform highp sampler2DShadow tS2;uniform mat4 mS2;uniform float kS;\nfloat suya(){vec3 q=(mS2*vec4(vMu,1.)).xyz;q.z-=.0030;if(q.z>1.)return 1.;float r=.0032;return .25*(texture(tS2,q+vec3(r,.4*r,0.))+texture(tS2,q+vec3(-.4*r,r,0.))+texture(tS2,q+vec3(-r,-.4*r,0.))+texture(tS2,q+vec3(.4*r,-r,0.)));}')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vQ.y,.25,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vQ.x;')
   .replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );\n#if UNROLLED_LOOP_INDEX == 0\n directLight.color*=kS*suya();\n#endif'))
   // piel mojada de luna: el canto coge luz, para que se recorte
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{vec3 Vb=normalize(vViewPosition);float bo=pow(1.-clamp(dot(normal,Vb),0.,1.),3.);totalEmissiveRadiance+=diffuseColor.rgb*bo*'+(M.noche?'vec3(.10,.15,.26)':'vec3(.5,.26,.12)')+';}')};
 const mt=new T.MeshStandardMaterial({map:c,normalMap:n,vertexColors:true,roughness:1,metalness:0,envMapIntensity:1.1,side:2}),g=D.geo(nombre),ma=new T.Mesh(g,conPiel(mt,'bicho-'+nombre,tex,{f:vivo}));ma.frustumCulled=false;ma.castShadow=false;ma.receiveShadow=false;o.add(ma);M.e.add(o);
 for(const k in D.ind.g)if(k!==nombre)void 0;
 // ---- su sombra: una cámara puesta en la luna, solo para él ----
 const rt=new T.WebGLRenderTarget(512,1024,{depthBuffer:true});rt.depthTexture=new T.DepthTexture(512,1024,T.UnsignedIntType);rt.depthTexture.compareFunction=T.LessEqualCompare;rt.depthTexture.magFilter=rt.depthTexture.minFilter=T.LinearFilter;
 const cs=new T.OrthographicCamera(-ancho,ancho,alto*.62,-alto*.62,1,140),es=new T.Scene(),mp=new T.Mesh(g,conPiel(new T.MeshBasicMaterial({side:2,colorWrite:false}),'bicho-s-'+nombre,tex));mp.frustumCulled=false;es.add(mp);W.tS2.value=rt.depthTexture;const cen=new T.Vector3(),ses=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
 const sombra=()=>{mp.position.copy(o.position);mp.rotation.copy(o.rotation);mp.updateMatrixWorld();cen.copy(o.position);cen.y+=alto*.42;cs.position.copy(cen).addScaledVector(M.SOL,40);cs.lookAt(cen);cs.updateMatrixWorld();cs.updateProjectionMatrix();const v=cs.matrixWorldInverse.copy(cs.matrixWorld).invert();W.mS2.value.copy(ses).multiply(cs.projectionMatrix).multiply(v);const a=M.r.getRenderTarget(),au=M.r.shadowMap.autoUpdate;M.r.shadowMap.autoUpdate=false;M.r.setRenderTarget(rt);M.r.clear();M.r.render(es,cs);M.r.setRenderTarget(a);M.r.shadowMap.autoUpdate=au;W.s2.value.set(o.position.x,o.position.z,o.visible?1:0,alto)};
 // ---- movimientos: el que manda y los que se van apagando ----
 const pistas=[];let fase=0,luz=1;const PASO=/^(anda|tantea|corre|acecha)$/;
 const b={D,o,tex,Mz,malla:ma,pistas,clip:null,t:0,
  /** clip = nombre; v = a qué velocidad va de verdad; t = segundo del gesto (o null y sigue solo) */
  pon(dt,clip,{v=0,t=null,x=0,y=0,z=0,g=0,funde=.28}={}){const c=D.clips[clip]||D.clips.espera||D.clips.quieta;if(b.clip!==clip){b.clip=clip;b.t=0;pistas.push({c,n:clip,w:pistas.length?0:1,t:0,fu:funde})}
   const an=D.clips[clip]&&PASO.test(clip)?c:null;if(an)fase=(fase+Math.max(.15,Math.abs(v))*dt/(an.v*an.dur))%1;b.fase=fase;b.t=t??b.t+dt;let s=0;
   for(let i=0;i<pistas.length;i++){const p=pistas[i],m=i===pistas.length-1;p.w=m?Math.min(1,p.w+dt/p.fu):Math.max(0,p.w-dt/pistas[pistas.length-1].fu);p.t=PASO.test(p.n)?fase*p.c.dur:m?b.t:p.t+dt}
   while(pistas.length>1&&pistas[0].w<=0)pistas.shift();while(pistas.length>4)pistas.shift();Mz.fill(0);for(const p of pistas)s+=p.k=ss(0,1,p.w)+1e-6;
   for(const p of pistas){const c=p.c,bu=D.ind.a[p.n]?.bucle??PASO.test(p.n),f=bu?(p.t*c.fps)%c.n:Math.min(c.n-1,Math.max(0,p.t*c.fps)),i=Math.floor(f)%c.n,j=bu?(i+1)%c.n:Math.min(c.n-1,i+1),u=f-Math.floor(f),L=nh*12,A=p.k/s*(1-u),B=p.k/s*u,a=i*L,q=j*L,m=c.M;for(let n=0;n<L;n++)Mz[n]+=A*m[a+n]+B*m[q+n]}
   tex.image.data.set(Mz);tex.needsUpdate=true;o.position.set(x,y,z);o.rotation.y=g;o.updateMatrixWorld();
   // cuánta luna le llega a él, comparada con la que le llega al soldado
   luz+=(M.luzEn(x,z,2.4)-luz)*(1-Math.exp(-dt*4));un.kS.value=Math.min(8,luz*M.solI/Math.max(1e-3,M.sol.intensity));sombra()},
  /** sitio de un hueso en el mundo (o de un punto en reposo pegado a él) */
  donde(h,p,s=new T.Vector3()){const i=D.hueso(h)*12,q=p||D.ind.junta[D.hueso(h)];return s.set(Mz[i]*q[0]+Mz[i+1]*q[1]+Mz[i+2]*q[2]+Mz[i+3],Mz[i+4]*q[0]+Mz[i+5]*q[1]+Mz[i+6]*q[2]+Mz[i+7],Mz[i+8]*q[0]+Mz[i+9]*q[1]+Mz[i+10]*q[2]+Mz[i+11]).applyMatrix4(o.matrixWorld)},
  ve(si){o.visible=si;W.s2.value.z=si?1:0}};
 return b}
