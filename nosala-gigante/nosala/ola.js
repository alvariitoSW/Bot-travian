// La ola que te devuelve: una pared de agua que viene de frente con el sol detrás. Se ve verde por donde el agua es delgada, y con espuma en el filo.
import * as T from 'three';
/** O=gol(M); O.pon({x,z,y,h,rompe}) en cada cuadro: z = dónde está el filo, h = metros de alto, rompe = 0…1 · O.fuera() */
export function gol(M){const{W,e,sueltos}=M,k={h:{value:1},ro:{value:0}},g=new T.PlaneGeometry(1,1,96,40);
 const m=new T.Mesh(g,sueltos({t:W.t,tL:W.tL,cSol:W.cSol,cCie:W.cCie,...k},new T.ShaderMaterial({side:T.DoubleSide,transparent:true,vertexShader:`uniform float t,h,ro;uniform sampler2D tL;varying float a;varying vec2 q;varying vec3 w;
void main(){float u=position.x*2.,s=position.y+.5;/* s: 0 = al pie, hacia quien mira; .62 = el filo; 1 = al otro lado */
 float X=u*95.,b=.86+.14*sin(X*.05+1.)+.06*sin(X*.17+t*.4),H=h*b*(1.-.55*u*u);
 // el perfil: una falda larga, la cara cada vez más de pie, y el labio que se adelanta al romper
 float c=smoothstep(0.,.62,s),y=H*(s<.62?pow(c,1.75):1.-pow((s-.62)/.38,1.6)),z=s<.62?-(1.-s/.62)*(9.+h*1.1)+0.:(s-.62)/.38*16.;
 float la=smoothstep(.40,.62,s)*(1.-smoothstep(.62,.80,s));z-=la*ro*H*.38;y-=la*ro*ro*H*.05;
 float r=texture2D(tL,vec2(X*.021,s*.9-t*.10)).r-.5;y+=r*.34*c*min(1.,h*.3);z+=r*.7*c;
 a=c*step(s,.6201)+(1.-(s-.62)/.38)*step(.6201,s);q=vec2(X,s);vec4 p=modelMatrix*vec4(X,y,z,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`#include <common>
uniform float t,h,ro;uniform sampler2D tL;uniform vec3 cSol,cCie;varying float a;varying vec2 q;varying vec3 w;
void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));vec3 v=normalize(cameraPosition-w);if(dot(n,v)<0.)n=-n;
 float r1=texture2D(tL,vec2(q.x*.045,q.y*2.1-t*.22)).r,r2=texture2D(tL,vec2(q.x*.13+.3,q.y*5.2-t*.40)).r,r=r1*.6+r2*.4;
 vec3 ho=vec3(.020,.19,.21),ve=vec3(.10,.50,.40);float fi=pow(a,2.6);vec3 c=mix(ho,ve,smoothstep(.10,.95,fi+(r-.5)*.35))*(cCie*.9+cSol*.50);
 c+=cSol*vec3(.55,.80,.45)*.34*pow(a,7.)*(.6+.8*r);// el sol pasa por el filo
 float fr=pow(1.-max(dot(n,v),0.),4.);c=mix(c,cCie*.85,fr*.45*(1.-fi));
 // vetas de espuma que suben por la cara, y el labio blanco
 float f1=texture2D(tL,vec2(q.x*.42+r1*.10,q.y*.55-t*.16)).r,f2=texture2D(tL,vec2(q.x*1.15-r2*.12,q.y*1.3-t*.30)).r,f=f1*.55+f2*.45,al=smoothstep(.25,1.,a);
 float es=smoothstep(.60-.10*al,.74-.06*al,f)*(.10+.50*al*al);/* hilos finos que sube la cara */es=max(es,smoothstep(.90-.20*ro,1.02-.06*ro,a+(f-.5)*.34)*(.70+.30*ro));c=mix(c,(cCie*.75+cSol*.62)*vec3(.98,.96,.95),min(1.,es));
 float pie=smoothstep(0.,.10,a+.06*(r-.5));gl_FragColor=vec4(c,pie);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})));m.frustumCulled=false;m.renderOrder=4;m.castShadow=m.receiveShadow=false;e.add(m);
 return{m,pon({x,z,y,h,rompe=0}){m.position.set(x,y,z);k.h.value=h;k.ro.value=rompe},fuera(){m.removeFromParent();g.dispose();m.material.dispose()}}}
