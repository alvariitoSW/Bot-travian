// Los destellos de lo que se puede coger: que se encuentre sin ensuciar la pantalla. Cada cosa da un guiño de luz de vez en cuando;
// al pararse a mirar, sale una onda desde el soldado y todo lo que hay alrededor contesta. Un solo dibujo para todas.
//   const ch=chispas(M,[{x,y,z}…]);  por cuadro: ch.paso(dt,{x,z,quieto,hay:i=>bool,ve:si})
import * as T from 'three';
const V=26; // a cuántos metros por segundo se abre la onda
export function chispas(M,L){const n=L.length,G=new T.BufferGeometry(),p=new Float32Array(n*3),a=new Float32Array(n*2),U={t:{value:0},o:{value:-1},s:{value:new T.Vector2()},k:{value:0},px:{value:1}};L.forEach((q,i)=>{p[i*3]=q.x;p[i*3+1]=q.y+.20;p[i*3+2]=q.z;a[i*2]=(i*.618)%1;a[i*2+1]=1});
 G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('aC',new T.BufferAttribute(a,2));
 const m=new T.Points(G,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.NormalBlending,toneMapped:false,vertexShader:`attribute vec2 aC;uniform float t,o,k,px;uniform vec2 s;varying float b;
void main(){vec4 c=modelViewMatrix*vec4(position,1.);float d=length(position.xz-s),f=fract(t/3.4+aC.x),g=smoothstep(0.,.05,f)*smoothstep(.20,.06,f),w=o<0.?0.:exp(-pow((o*${V.toFixed(1)}-d)/4.,2.))+.55*step(d,o*${V.toFixed(1)})*exp(-max(0.,o-d/${V.toFixed(1)})*.5);
b=k*aC.y*max(g*.85,w)*smoothstep(46.,30.,d)*smoothstep(1.5,3.2,d);gl_Position=projectionMatrix*c;/* que un guiño lejano se vea, y uno cercano no estorbe */gl_PointSize=b<.01?0.:px*clamp(21.+50./max(1.,-c.z),21.,34.)*(.62+.5*min(b,1.));if(b<.01)gl_Position=vec4(0.,0.,2.,1.);}`,
  fragmentShader:`#include <common>
varying float b;void main(){vec2 u=abs(gl_PointCoord*2.-1.);float r=length(u),e=max(0.,1.-u.x)*smoothstep(.13,.0,u.y)+max(0.,1.-u.y)*smoothstep(.13,.0,u.x),c=exp(-r*r*22.),h=exp(-r*r*5.);/* el centro, blanco; alrededor, oro: así se ve en la arena clara y en la hierba oscura */float a=clamp(c*1.4+e*.95+h*.42,0.,1.);gl_FragColor=vec4(mix(vec3(1.,.60,.13),vec3(1.,.98,.90),clamp(c*1.6+e*e*.9,0.,1.)),a*clamp(b*1.15,0.,1.)*(1.-smoothstep(.86,1.,r)));
#include <colorspace_fragment>
}`}));m.frustumCulled=false;m.renderOrder=8;M.e.add(m);let q0=0;
 return{m,U,paso(dt,{x,z,quieto=0,hay,ve=true}){U.t.value+=dt;U.s.value.set(x,z);const c=quieto>.8;if(c&&U.o.value<0)U.o.value=0;else if(U.o.value>=0){U.o.value+=dt;if(!c&&U.o.value>1.6)U.o.value=-1}U.k.value+=((ve?1:0)-U.k.value)*(1-Math.exp(-dt*5));U.px.value=M.r.domElement.height/540;let s=0;for(let i=0;i<n;i++){const v=hay(i)?1:0;if(a[i*2+1]!==v){a[i*2+1]=v;s=1}}if(s)G.attributes.aC.needsUpdate=true;m.visible=U.k.value>.02},fuera(){M.e.remove(m);G.dispose();m.material.dispose()}}}
