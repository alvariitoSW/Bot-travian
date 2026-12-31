// Un trapo rojo grande en un remo hincado: marca el corro del fuego y se ve desde lejos. El rojo es el mismo de los mojones del camino: quien sigue los trapos llega al fuego.
//   const s=trapo(M,x,z,g) → s.paso(dt,racha) · s.fuera()
import * as T from 'three';import {pieza} from './objetos.js';import {fb,ss,lp} from './terreno.js';
const {sin,cos,PI}=Math,NX=14,NY=12,LA=1.75,AL=1.15,ALTO=5.2;
/** talla: 1, el del corro; más, un palo de barco con su vela · sola: no hace sombra y no se dibuja si no se ve (la isla grande va justa de llamadas) */
export function trapo(M,x,z,g=0,{talla=1,sola=false}={}){const o=new T.Group(),mM=M.prep(new T.MeshStandardMaterial({vertexColors:true,roughness:.85}),'remo-t'),mT=M.prep(new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide,emissive:'#7a120b',emissiveIntensity:M.noche?0:.50,color:M.noche?'#6f6a78':'#fff'}),'vela-t');
 // el remo, con la pala rota hacia arriba
 const q=pieza();q.tubo(Array.from({length:9},(_,i)=>{const u=i/8;return[.05*sin(u*2.2),lp(-.25,ALTO,u),.03*sin(u*4)]}),(u,a)=>.034*(1.1-.25*u)*(1+.05*sin(3*a+u*20)),(u,a)=>{const n=fb(a*1.4,u*5,3),k=.72+.4*fb(u*50,a*3,2);return[lp(.12,.34,n)*k,lp(.08,.235,n)*k,lp(.05,.14,n)*k]},{l:9,m:30});const pa=new T.Mesh(q.geo(),mM);pa.castShadow=true;o.add(pa);
 const G=new T.PlaneGeometry(LA,AL,NX,NY),P=G.attributes.position,te=new T.Mesh(G,mT);te.castShadow=!sola;te.frustumCulled=sola;if(sola){pa.castShadow=false;G.boundingSphere=new T.Sphere(new T.Vector3(.4,ALTO-.8,0),LA+.8)}
 // deshilachado: el borde suelto no acaba derecho
 const B=new Float32Array(P.count*2);for(let i=0;i<P.count;i++){const u=(P.getX(i)+LA/2)/LA,v=(P.getY(i)+AL/2)/AL;B[i*2]=u*(1-(.55*fb(v*5,3,2)+.25*fb(v*17,1,2))*ss(.35,1,u));B[i*2+1]=v}
 {const C=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){const v=B[i*2+1],g=.78+.40*fb(i*.7,v*4,2);C.set([.50*g,.045*g,.03*g],i*3)}G.setAttribute('color',new T.BufferAttribute(C,3))}
 o.add(te);o.position.set(x,M.alt(x,z),z);o.rotation.y=g;o.scale.setScalar(talla);M.e.add(o);let t=0,f=.4;const a0=Math.atan2(-M.VIE[1],M.VIE[0])-g;
 const S={o,paso(dt,ra=.4){t+=dt*(2.2+3.4*f);f+=(ra-f)*(1-Math.exp(-dt*2));const cae=lp(.34,.03,ss(.05,.75,f));for(let i=0;i<P.count;i++){const u=B[i*2],v=B[i*2+1],w=u*LA,k=.5+.5*f,on=.13*u*sin(u*7.5-t*1.6+v*.8)*k+.05*u*sin(u*15-t*2.7+v*2)*k,ang=a0+.12*sin(t*.31),X=.05+w*cos(cae*u)*.98,Y=ALTO-.12-(1-v)*AL*(1-.18*u)-w*sin(cae*u)*.9+.04*u*sin(t*1.3+u*4);P.setXYZ(i,X*cos(ang)+on*sin(ang),Y,-X*sin(ang)+on*cos(ang))}P.needsUpdate=true;G.computeVertexNormals()},fuera(){M.e.remove(o)}};S.paso(.01);return S}
