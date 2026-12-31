// EL POBLADO QUE SE CERRÓ: dónde va cada cosa. Solo números. U: del templo a la plaza; V: a la derecha (+X local). Ver POBLADO.md
import {crudo} from '../../nosala-isla.js';import {fb,ss} from '../../terreno.js';
const {hypot:H,max,min,abs,cos,sin,PI}=Math;export const O=[160,242],G=.504204,cU=[sin(G),cos(G)],cV=[cos(G),-sin(G)];
export const mu=(u,v)=>[O[0]+u*cU[0]+v*cV[0],O[1]+u*cU[1]+v*cV[1]],uv=(x,z)=>{const a=x-O[0],b=z-O[1];return[a*cU[0]+b*cU[1],a*cV[0]+b*cV[1]]};
// [pieza, U, V, giro extra en grados, medio ancho X, medio largo Z, alto para la sombra]
export const PLANTA=[['templo',0,0,0,5.2,7,2],['casa_a',16,-7.6,2,2.5,3.1,3.1],['casa_c',25,-7.8,-2,2.5,3,0],['casa_b',34,-8,2,2.7,3,2.4],['cimiento',14,8,0,2.5,3,.3],['casa_a',23,7.8,-2,2.5,3.1,3.1],['casa_e',32.4,7.4,0,2.3,2.4,6],['casa_b',42,11.2,2,2.7,3,2.4],['casa_a',53,-12,-2,2.5,3.1,3.1],['casa_c',60.5,-5,3,2.5,3,0],['casa_a',53,10,2,2.5,3.1,3.1],['cimiento',24,18,4,2.5,3,.3],['casa_c',35,18,-6,2.5,3,0]]
 .map(([n,u,v,g,a,b,h])=>{const[x,z]=mu(u,v),q=G+g*PI/180;let y=99;for(const i of[-1,0,1])for(const j of[-1,0,1])y=min(y,crudo(x+i*a*cos(q)+j*b*sin(q),z-i*a*sin(q)+j*b*cos(q)));return{n,u,v,x,z,g:q,a,b,h,y:max(y,crudo(x,z)-.35)}});
const cj=(x,z,o,m)=>{const dx=x-o.x,dz=z-o.z,c=cos(o.g),s=sin(o.g),p=abs(dx*c-dz*s)-o.a-m,q=abs(dx*s+dz*c)-o.b-m;return H(max(p,0),max(q,0))+min(max(p,q),0)};
/** senda: de la plaza baja hacia el pozo y hacia la garganta de la cala */
const SENDA=[mu(54,4),mu(60,12),[214,262],[206,240],[192,222],[176,206],[158,190],[138,176],[108,164],[80,152]],seg=(x,z)=>{let m=1e9;for(let i=0;i<SENDA.length-1;i++){const[a,b]=SENDA[i],[e,f]=SENDA[i+1],u=e-a,v=f-b,k=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));m=min(m,H(x-a-u*k,z-b-v*k))}return m};
/** metros a la tierra pisada (negativo, dentro) */
export const pisado=(x,z)=>{if(x<70||x>230||z<140||z>320)return 99;const[u,v]=uv(x,z);let d=max(abs(v)-4,7-u,u-46);d=min(d,(H((u-50)/9,(v-1)/9)-1)*9,seg(x,z)-1.1);return d};
export const dentro=(x,z)=>{let d=99;if(x>140&&x<230&&z>220&&z<320)for(const o of PLANTA)d=min(d,cj(x,z,o,.05));return d};
/** cuánta hierba deja: se mete en la calle a manchas y crece al pie de los muros */
export const poda=(x,z,g)=>{const d=pisado(x,z),c=dentro(x,z);if(d>6&&c>6)return g;const r=(fb(x*.22+3,z*.22+8,3)-.45)*5+(fb(x*.9,z*.9,2)-.45)*1.4;let k=min(g,-.5+1.6*ss(-1.2,2.4,d+r));if(d<8)k=min(k,.62);if(c<.6)k=min(k,-.8+ss(-.2,.6,c)*(.8+k));return k};
export const senda=(x,z)=>max(0,min(pisado(x,z)+1.1,dentro(x,z)+1.2));
export const SOMBRAS=PLANTA.filter(o=>o.h).map(o=>[o.x,o.z,o.g,o.a-.1,o.b-.1,o.h]).concat([[...mu(-1.4,2.6),G,.4,3.6,5.6],[...mu(-1.4,-2.6),G,.4,3.6,5.6]]);
// ── LA LUZ QUE CRUZA EL TEMPLO ── el sol (o la luna) pasa entre las columnas y por el ojo: en la plaza queda dibujada una almendra. y0: suelo del templo
const Y0=PLANTA[0].y,ZF=6.2,al=(x,y,a,b)=>{const R=(a*a+b*b)/(2*b),k=R-b;return max(H(x,y-k),H(x,y+k))-R};
export const luz=(x,z,y,S)=>{if(x<150||x>232||z<236||z>322)return 1;const h=H(S[0],S[2]),t=S[1]/h,U=-(S[0]*cU[0]+S[2]*cU[1])/h,V=-(S[0]*cV[0]+S[2]*cV[1])/h;if(U<.5)return 1;const[u,v]=uv(x,z);if(u<ZF+.4)return 1;const d=(u-ZF)/U,X=v-V*d,Y=y+d*t-Y0,w=min(.27,.07+.014*d),k=q=>ss(-w,w,q);
 let l=max(k(abs(X)-5.0),0);const f=(()=>{if(Y<2)return 0;if(Y<6.6)return min(...[-4.1,-1.4,1.4,4.1].map(c=>k(abs(X-c)-.47-.12*ss(5.6,6.6,Y))))*k(Y-2)*k(6.6-Y);if(Y<7.3)return 0;return max(k(Y-7.35-2.05*(1-abs(X)/5.2)),k(-al(X,Y-8,1.7,.565)))})();return max(l,f)};
// ── ENSERES ── [pieza, tipo, U, V, giro extra °, y sobre el suelo] o, si van en una casa: [pieza, tipo, {c: nº en PLANTA, p:[x,y,z] local}, giro extra °]
const E_=[['escalera',1,{c:5,p:[-.9,.05,-.9]},14],['trapo_poblado',2,{c:5,p:[-.9,.05,-.9]},14],['escalera',1,{c:1,p:[-.9,.05,-.9]},-160],['escalera',1,{c:8,p:[-.9,.05,-.9]},100],['tablones',1,{c:5,p:[-1.2,3.52,4.45]},-3],
 ['horno',0,38.5,-11.6,118,0],['tinaja',0,12.6,-4.4,20,0],['tinaja_rota',0,20.6,4.3,-35,0],['tinaja',0,20.2,-4.2,80,-.04],['tinaja',0,47.6,8.6,200,0],['muela',0,28.2,3.6,50,0],
 ['barca',1,57,3.4,64,0],['secadero',1,55.6,-6.6,18,0],['murete',0,10.4,5,3,0],['murete',0,20.6,-10.2,96,0],['murete',0,46.4,-7.6,-24,0],['murete',0,27.4,4.7,184,0],
 ['tapa',0,38.4,2.9,30,0],['tapa_madera',1,38.4,2.9,30,0],['raiz_templo',1,0,0,0,null],
 // la vida, arriba: la escalera recogida encima de la puerta tapiada, el agua, la ropa y el fuego en los tejados
 ['escalera',1,{c:8,p:[1.75,3.22,-1.9],v:1.36},4],['escalera',1,{c:10,p:[1.7,3.22,-1.9],v:1.36},-5],['tinaja',0,{c:6,p:[1.35,6.1,.9]},30],['tinaja',0,{c:6,p:[.75,6.1,1.45]},140],['tinaja_rota',0,{c:6,p:[-1.2,6.1,1.2]},200],['secadero',1,{c:5,p:[.2,3.05,1.2]},4],['tinaja',0,{c:8,p:[-1.5,3.0,1.6]},60],['secadero',1,{c:8,p:[-.2,3.05,1.5]},-3],['tinaja',0,{c:1,p:[1.4,3.02,1.5]},10],['tinaja',0,{c:10,p:[-1.6,3.0,1.7]},300]];
export const ENSERES=E_.map(([n,t,u,v,g,dy])=>{if(typeof u==='object'){const c=PLANTA[u.c],[a,b,d]=u.p,C=cos(c.g),S=sin(c.g);return{n,t,v:u.v,x:c.x+a*C+d*S,z:c.z-a*S+d*C,y:c.y+b,g:c.g+v*PI/180}}const[x,z]=mu(u,v);return{n,t,x,z,y:dy===null?PLANTA[0].y:crudo(x,z)+dy-.06,g:G+g*PI/180}});
