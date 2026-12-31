// Los cuarenta que reman y el hombre del timón, para «Un minuto al timón». Se le da a barco({boga:tripulacion()}): sin esto, el barco es el de la tormenta.
// Cada hombre lleva en su malla dos posturas (el alcance y el final de la palada) y el dibujo va de una a otra. Una sola fase para todos: hombres, remos y agua levantada.
import * as T from 'three';import {ancho,borda} from './barco.js';
const{sin,cos,PI,min,max}=Math;
/** bancos por banda, y sitio de cada uno: de popa a proa */
export const BANCOS=20,zB=i=>-8.55+.97*i,PALA=.42;
/** cuánto del recorrido lleva la palada en una fase (0 = alcance, 1 = final) y si la pala va metida en el agua */
const PAL=`float pal(float f){f=fract(f);return f<${PALA}?smoothstep(0.,${PALA},f):1.-smoothstep(${PALA},1.,f);}float hon(float f){f=fract(f);return smoothstep(0.,.06,f)*(1.-smoothstep(.37,.47,f));}`;
/** junta los puntos que caen en la misma casilla de «paso» metros y tira los triángulos que se quedan en nada. La misma cuenta que resume() de sombra.js: al juntar las ramas, que quede una */
export function resume(g,paso){const P=g.attributes.position.array,I=g.index.array,M=new Map(),o=[],ya=new Set(),r=v=>{const k=[0,1,2].map(c=>Math.round(P[v*3+c]/paso)).join();if(!M.has(k))M.set(k,v);return M.get(k)};
 for(let i=0;i<I.length;i+=3){const a=r(I[i]),b=r(I[i+1]),c=r(I[i+2]);if(a===b||b===c||a===c)continue;const k=[a,b,c].sort((x,y)=>x-y).join();if(!ya.has(k)){ya.add(k);o.push(a,b,c)}}return o}
export function tripulacion({cerca=4,paso=.088}={}){const Y={fa:{value:0},am:{value:.75},ti:{value:0},hombres:[]};
 Y.bancos=B=>{for(let i=0;i<BANCOS;i++)for(const s of[-1,1]){const z=zB(i),b=ancho(z)-.12,x=(b+.66)/2;B.caja([s*x,.42,z],[max(.3,b-.66),.07,.24],1);B.tubo([[s*(ancho(z)-.04),borda(z),z-.52,.035],[s*(ancho(z)-.02),borda(z)+.24,z-.52,.022]],5,1)}};
 Y.monta=({malla,pinta,pon,nave,postura,viste,mR,FAN,REM,mE})=>{REM.mallas=[];const todo=new T.Group();nave.add(todo);
  const dos=(a,b)=>{const g=viste(postura(a),.7),h=viste(postura(b),.7);g.setAttribute('aQ',h.attributes.position);g.setAttribute('aO',h.attributes.normal);return g};
  const suma=(g,L,mt)=>{g.setAttribute('aR',new T.InstancedBufferAttribute(new Float32Array(L.flat()),4));const o=new T.InstancedMesh(g,mt,1);o.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(16),16);o.count=L.length;o.frustumCulled=false;todo.add(o);REM.mallas.push(o);return o};
  const cuerpo=(u,p)=>{const m=pinta(u,`attribute vec2 aM;attribute vec4 aR;attribute vec3 aQ,aO;uniform float fa,am,ti;varying vec3 w,nn,lo;varying vec2 M_;varying float se;${PAL}void main(){se=aR.w;M_=aM;float p=${p};vec3 q=mix(position,aQ,p)-vec3(0.,.5,0.),n=mix(normal,aO,p);float k=smoothstep(.45,.95,position.y),a=(go*.40+sin(t*1.1+se*40.)*.03)*k,b=sin(t*.9+se*90.)*.05*k;q.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.yz;q.xy=mat2(cos(b),sin(b),-sin(b),cos(b))*q.xy;q.y+=.5;float c=cos(aR.z),s=sin(aR.z);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);q=R*q+vec3(aR.x,0.,aR.y);lo=position;nn=mat3(modelMatrix)*(R*n);vec4 W_=modelMatrix*vec4(q,1.);w=W_.xyz;gl_Position=projectionMatrix*viewMatrix*W_;}`,'void main(){',{side:2});m.fragmentShader=mR.fragmentShader;return m};
  // ---- remeros: miran a popa. Los de cerca del timón, con la malla entera; los demás, con la corta ----
  const g=dos({inc:.10,cab:-.55,ab:.10,mano:[.90,.86],codo:-.5},{inc:-.62,cab:-.10,ab:.10,mano:[.92,.30],codo:-.9}),f=new T.BufferGeometry();for(const n in g.attributes)f.setAttribute(n,g.attributes[n]);f.setIndex(resume(g,paso));
  const L=[];for(let i=0;i<BANCOS;i++)for(const s of[-1,1]){const z=zB(i);L.push([s*max(.80,ancho(z)-1.06),z,PI,((i*7+(s>0?3:0))*.137)%1])}
  const mt=cuerpo({fa:Y.fa,am:Y.am,ti:Y.ti},'.5+(pal(fa+(fract(aR.w*13.7)-.5)*.035)-.5)*am');suma(g,L.slice(0,cerca*2),mt);suma(f,L.slice(cerca*2),mt);
  // ---- remos: entran, tiran y salen con la misma fase ----
  const REMO='float se_=aR.z*7.+aR.w*2.,p=.5+(pal(fa)-.5)*am,h=hon(fa),b=.32*(1.-2.*p)+go*.35*sin(t*4.+se_),a=mix(.17,-.045,h)*mix(.6,1.,am)+go*.12*sin(t*3.+se_*2.);';
  {const m=malla();m.tubo([[-1.16,-.02,0,.028],[-.4,.0,0,.036],[0,0,0,.040],[4.3,-1.60,0,.034]],5,1);m.caja([4.95,-1.86,0],[1.45,.035,.22],1,{r:[0,0,-.392]});const P=[];for(let i=0;i<BANCOS;i++)for(const s of[-1,1]){const z=zB(i)-.52;P.push([s*(ancho(z)-.04),borda(z)-.12,z,s])}
   suma(m.geo(),P,pinta({co:{value:0},fa:Y.fa,am:Y.am},`attribute vec2 aG,aM;attribute vec4 aR;uniform float fa,am;varying vec3 w,nn,lo;varying vec2 G,M_;${PAL}void main(){lo=vec3(0.);G=aG;M_=aM;${REMO}vec3 q=position,n=normal;q.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xy;q.xz=mat2(cos(b),sin(b),-sin(b),cos(b))*q.xz;q.x*=aR.w;n.x*=aR.w;vec4 W_=modelMatrix*vec4(q+aR.xyz,1.);w=W_.xyz;nn=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*W_;}`,FAN,{side:2}));
   // el agua que levanta cada pala: un puñado blanco al entrar y otro, más largo, al salir
   const e=new T.PlaneGeometry(2,2);const o=suma(e,P,pinta({fa:Y.fa,am:Y.am},`attribute vec4 aR;uniform float fa,am;varying vec2 u;varying float k;varying vec3 w;${PAL}void main(){${REMO}vec3 q=vec3(5.1,-1.93,0.);float f=fract(fa),e1=smoothstep(.0,.05,f)*smoothstep(.22,.05,f),e2=smoothstep(.34,.42,f)*smoothstep(.75,.45,f);k=max(e1*.8,e2)*am;q.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xy;q.xz=mat2(cos(b),sin(b),-sin(b),cos(b))*q.xz;q.x*=aR.w;q=(modelMatrix*vec4(q+aR.xyz,1.)).xyz;w=q;u=position.xy;vec4 c=viewMatrix*vec4(q,1.);float s=(.32+.75*e2*smoothstep(.36,.7,f)+.4*e1)*(.6+.7*am);c.xy+=position.xy*vec2(s*1.25,s*.75);gl_Position=k<.02?vec4(0.,0.,2.,0.):projectionMatrix*c;}`,`varying vec2 u;varying float k;varying vec3 w;void main(){float r=length(u),n=texture2D(tL,u*.35+w.xz*.21+t*.2).r,a=smoothstep(1.,.25,r+(n-.42)*1.6)*k;if(a<.02)discard;gl_FragColor=vec4(aire(vec3(.62,.70,.73)*(luz(w,vec3(0.,1.,0.),1.)*1.2+vec3(.022,.036,.042)),w),a*.85);`,{transparent:true,depthWrite:false,side:2}));o.renderOrder=5;REM.agua=o}
  // ---- el timonel: de pie, con la caña cogida con las dos manos; se vence con ella ----
  const Z=-10.75,ho={raiz:.93,pie:[.12,.05],cab:-.75,ab:.16,codo:-.9},gt=dos({...ho,inc:-.50,mano:[1.06,.52]},{...ho,inc:-.30,mano:[1.06,.52]});Y.timonel=suma(gt,[[0,Z,0,.42]],cuerpo({fa:Y.fa,am:Y.am,ti:Y.ti},'min(1.,abs(ti))'));
  {const v=Y.timonel.material;v.vertexShader=v.vertexShader.replace('vec4 W_=modelMatrix','q.x-=ti*(.05+.42*smoothstep(.2,1.25,q.y));vec4 W_=modelMatrix')}
  // ---- los dos remos de timón y la vara que los une: van con el dedo, al instante ----
  const m=malla();m.tubo([[-1.62,1.10,Z+.54,.032],[0,1.07,Z+.54,.038],[1.62,1.10,Z+.54,.032]],7,1);const vara=pon(m.geo(),mE,0,todo),pal=[-1,1].map(s=>{const m=malla();m.tubo([[0,.62,.25,.055],[s*.25,-.2,-.1,.06],[s*.95,-2.4,-1.2,.06]],7,1);m.tubo([[0,.45,.2,.035],[-s*.05,.50,.75,.03]],5,1);m.caja([s*1.05,-2.95,-1.5],[.07,1.9,.70],1,{r:[.45,0,s*.28]});const o=pon(m.geo(),mE,0,todo);o.position.set(s*1.72,.65,Z-.2);return o});
  /** caña: −1..1, lo que pide la mano · la caña va al revés que la proa, como las de verdad */
  Y.mueve=(fase,fuerza,cana)=>{Y.fa.value=fase%1;Y.am.value=fuerza;Y.ti.value=-cana;vara.position.x=cana*.42;for(const o of pal)o.rotation.y=cana*.5};Y.mueve(0,.7,0);
  return todo};
 return Y}
