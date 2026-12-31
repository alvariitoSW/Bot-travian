// Dónde está cada gigante. Solo números; lo usan cocer.mjs (Node) y planta.js (navegador)
const {cos,sin,hypot:H}=Math;
export const mul=(A,B)=>({m:[0,1,2].flatMap(i=>[0,1,2].map(j=>A.m[i*3]*B.m[j]+A.m[i*3+1]*B.m[3+j]+A.m[i*3+2]*B.m[6+j])),t:ap(A,B.t)});
export const ap=(A,[x,y,z])=>[0,1,2].map(i=>A.m[i*3]*x+A.m[i*3+1]*y+A.m[i*3+2]*z+A.t[i]);
export const gi=(A,[x,y,z])=>[0,1,2].map(i=>A.m[i*3]*x+A.m[i*3+1]*y+A.m[i*3+2]*z);
export const T=(x,y,z)=>({m:[1,0,0,0,1,0,0,0,1],t:[x,y,z]}),S=(k,ky=k,kz=k)=>({m:[k,0,0,0,ky,0,0,0,kz],t:[0,0,0]});
export const RY=g=>({m:[cos(g),0,sin(g),0,1,0,-sin(g),0,cos(g)],t:[0,0,0]}),RZ=g=>({m:[cos(g),-sin(g),0,sin(g),cos(g),0,0,0,1],t:[0,0,0]}),RX=g=>({m:[1,0,0,0,cos(g),-sin(g),0,sin(g),cos(g)],t:[0,0,0]});
export const N=v=>{const l=H(...v);return v.map(x=>x/l)},X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],D=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
/** base con el eje Y y el Z dados (el Z se endereza) */
export const base=(y,z,t)=>{y=N(y);const k=D(y,z);z=N(z.map((v,i)=>v-y[i]*k));const x=X(y,z);return{m:[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]],t}};
export const M=(...L)=>L.reduce(mul);
const GF=Math.atan2(-.4794,-.8776); // mira a (.878,−.479): al norte y hacia tierra
export const SUBE=8,LEAN=[.27,.19,.20]; // piernas largas; cuánto se echa hacia delante cada uno
// tres andares: 0 llega y agarra el acantilado · 1 empuja con las dos manos · 2 se hunde y le falta un brazo
export const GIG=[{x:130,z:279,y:-1.4,g:GF},{x:88.5,z:301,y:-4.4,g:GF-.03},{x:44,z:344,y:-24,g:GF+.10}].map((o,i)=>({...o,i,A:M(T(o.x,o.y,o.z),RY(o.g))}));
const inv=(A,p)=>{const q=p.map((v,i)=>v-A.t[i]);return[0,1,2].map(i=>A.m[i]*q[0]+A.m[3+i]*q[1]+A.m[6+i]*q[2])};
export const MANO=(v=>[v[0],v[1]-SUBE,v[2]])(inv(GIG[0].A,[152,30.4,259])); // la palma, en el gigante 0
export const DECK=i=>[8.2-LEAN[i]*19,40+SUBE,0];
const GK=[2.9,.04,.5],IN=[[0,.03],[.02,-.035],[-.09,.07]]; // giro e inclinación de la carga
export const KA=i=>M(GIG[i].A,T(...DECK(i)),RX(IN[i][0]),RZ(IN[i][1]),RY(GK[i]));
export const CAB=(i,baja=[.02,.10,.16][i])=>M(T(-7.6-LEAN[i]*17.4,38.4+SUBE,0),RZ(.10+baja),S(3),T(-.3,-3.9,0));
export const CAIDO=base([.36,.02,-.93],[.5,1,.1],[40,-1.6,318]);
export const TESTA=M(T(60.5,-4.4,277),RY(GF-.12),RZ(.24),RX(-.14),S(3.1)); // la cabeza caída, a un lado
export const TROZO_A=base([.10,.66,-.74],[.95,.1,.2],[50,4.2,264]),TROZO_B=base([.35,.85,-.25],[.8,.1,.5],[66,-3.2,303]);

// el mirador del hombro del primero: su +z mira al llano del sur, donde irá la ciudad hacia abajo
export const LLANO=[10,226];
export const MIR=(()=>{const c=ap(GIG[0].A,[2.7,45.5,13.9]);return M(T(...c),RY(Math.atan2(LLANO[0]-c[0],LLANO[1]-c[2])))})();
export const BRAZO=ap(GIG[0].A,[-5.0,43.3,9.4]),SUBIDA=ap(KA(0),[-10.7,.12,-7.3]); // donde acaba la escalera del brazo y donde se llega a la calle
export const enMir=p=>inv(MIR,p);
