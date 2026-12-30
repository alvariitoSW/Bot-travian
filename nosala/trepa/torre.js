// La torre de prueba para escalar: 29 m, tres cuerpos, dos caminos por cuerpo (uno corto que cansa y otro largo con descansos). Solo números: corre también en Node.
// Todo son cajas [x0,x1,y0,y1,z0,z1,qué] y agarres (rayas donde cabe la mano). Metros desde el pie. Cara oeste: −x. Cara del mar y del sol: −z.
// agarre: {a,b: extremos, n:[nx,nz] hacia fuera, borde: se puede subir encima, floja: se rompe, C:[x,z] de la pared}
export const SALE=.13; // lo que sobresale un canto
const caja=(L,x0,x1,y0,y1,z0,z1,q='muro')=>{const c={x0,x1,y0,y1,z0,z1,q};L.push(c);return c};
export function torre(){const S=[],H=[];
 // un canto en la cara de normal n. d = a qué distancia del centro está la cara; u0,u1 = de dónde a dónde; y = alto del filo
 const canto=(n,d,u0,u1,y,o={})=>{const[nx,nz]=n,f=d+SALE,p=u=>nx?[nx*f,y,u]:[u,y,nz*f],h={a:p(u0),b:p(u1),n,y,...o};H.push(h);
  if(!o.borde){const g=.13;h.caja=nx?caja(S,Math.min(nx*(d-.12),nx*f),Math.max(nx*(d-.12),nx*f),y-g,y,u0,u1,o.floja?'floja':'canto'):caja(S,u0,u1,y-g,y,Math.min(nz*(d-.12),nz*f),Math.max(nz*(d-.12),nz*f),o.floja?'floja':'canto')}return h};
 // un tronco colgado de dos sogas que se balancea a lo largo de la pared: A = cuánto, l = largo de la soga
 const tronco=(n,d,u,y,A,l,f=0)=>{const[nx,nz]=n,L=.5,c=canto(n,d+.45,u-L,u+L,y,{mueve:{A,l,w:Math.sqrt(9.8/l)*.92,f}});c.caja.q='tronco';const k=d+.45+SALE;if(nx){c.caja.x0=Math.min(nx*(k-.26),nx*k);c.caja.x1=Math.max(nx*(k-.26),nx*k)}else{c.caja.z0=Math.min(nz*(k-.26),nz*k);c.caja.z1=Math.max(nz*(k-.26),nz*k)}c.caja.y0=y-.26};
 // el filo de arriba de una caja, del lado n: se agarra y se sube
 const filo=(n,d,u0,u1,y)=>{const[nx,nz]=n,p=u=>nx?[nx*d,y,u]:[u,y,nz*d];H.push({a:p(u0),b:p(u1),n,y,borde:true})};
 const O=[-1,0],E_=[1,0],M=[0,-1],T=[0,1],flo={floja:true};
 // ---- primer cuerpo: 12 × 12, 9 m. El corredor de arriba está roto en dos sitios
 caja(S,-4.4,4.4,-3,9,-4.4,4.4);
 caja(S,-6,-4.4,-3,9,-1.4,6);caja(S,-6,-4.4,-3,9,-6,-4.2);caja(S,-6,-4.4,-3,5.6,-4.2,-1.4); // oeste, con el hueco de 2,8 m
 caja(S,-4.4,-2.5,-3,9,4.4,6);caja(S,-2.5,2.5,-3,5.2,4.4,6);caja(S,2.5,6,-3,9,4.4,6);caja(S,-2.7,2.7,8.72,9,5.05,5.37,'viga'); // detrás, con la viga
 caja(S,4.4,6,-3,9,-6,4.4);caja(S,-4.4,4.4,-3,9,-6,-4.4);
 filo(O,6,-1.3,5.9,9);filo(O,6,-5.9,-4.3,9);filo(M,6,-5.9,5.9,9);filo(E_,6,-5.9,5.9,9);filo(T,6,-5.9,-2.6,9);filo(T,6,2.6,5.9,9);
 // los bordes del hueco: si el salto se queda corto, las manos llegan
 H.push({a:[-5.9,9,-4.2],b:[-4.5,9,-4.2],n:[0,1],y:9,borde:true},{a:[-5.9,9,-1.4],b:[-4.5,9,-1.4],n:[0,-1],y:9,borde:true});
 filo(O,6,-4.1,-1.5,5.6);filo(T,6,-2.4,2.4,5.2);// para salir del hueco si caes dentro: un canto en el lado, y de ahí al filo
 H.push({a:[-5.9,7.7,-1.53],b:[-4.5,7.7,-1.53],n:[0,-1],y:7.7});S.push({x0:-5.9,x1:-4.5,y0:7.6,y1:7.7,z0:-1.53,z1:-1.3,q:'canto'});
 H.push({a:[-2.37,7.5,4.5],b:[-2.37,7.5,5.9],n:[1,0],y:7.5});S.push({x0:-2.6,x1:-2.37,y0:7.38,y1:7.5,z0:4.5,z1:5.9,q:'canto'});filo([1,0],-2.5,4.5,5.9,9);H.at(-1).a=[-2.5,9,4.5];H.at(-1).b=[-2.5,9,5.9];
 // corto, al centro
 canto(O,6,.1,1.0,2.0);canto(O,6,.25,.85,2.65);canto(O,6,.0,.6,3.3);canto(O,6,.1,.75,4.55,flo);canto(O,6,.3,.9,5.2);canto(O,6,.1,.7,6.45);canto(O,6,-.1,.5,7.1,flo);canto(O,6,.05,.8,7.75);
 // largo, con balcón
 canto(O,6,2.2,4.0,2.0);canto(O,6,3.0,4.6,2.68);canto(O,6,3.8,5.6,3.35);caja(S,-6.95,-6,3.7,4.05,3.3,6,'repisa');H.push({a:[-6.95,4.05,3.4],b:[-6.95,4.05,5.9],n:O,y:4.05,borde:true});
 canto(O,6,3.6,5.6,6.0);canto(O,6,2.5,4.2,6.65);canto(O,6,1.5,3.1,7.3);canto(O,6,2.0,3.4,7.95);canto(O,6,2.4,3.6,8.42);
 // ---- segundo cuerpo: 8,8 × 8,8, de 9 a 19. En la cara del mar, una grieta de 2,6 m por la que se sube saltando de pared a pared
 caja(S,-4.4,-1.3,9,19,-4.4,4.4);caja(S,1.3,4.4,9,19,-4.4,4.4);caja(S,-1.3,1.3,9,19,-2.2,4.4);
 filo(M,4.4,-4.3,-1.4,19);filo(M,4.4,1.4,4.3,19);H.push({a:[-1.3,19,-4.3],b:[-1.3,19,-2.3],n:E_,y:19,borde:true},{a:[1.3,19,-4.3],b:[1.3,19,-2.3],n:O,y:19,borde:true});filo(O,4.4,-4.3,4.3,19);filo(E_,4.4,-4.3,4.3,19);filo(T,4.4,-4.3,4.3,19);
 const dI=(z0,z1,y,o)=>{H.push({a:[-1.3+SALE,y,z0],b:[-1.3+SALE,y,z1],n:E_,y,...o});H.at(-1).caja=caja(S,-1.42,-1.3+SALE,y-.105,y,z0,z1,o?.floja?'floja':'canto')},dD=(z0,z1,y,o)=>{H.push({a:[1.3-SALE,y,z0],b:[1.3-SALE,y,z1],n:O,y,...o});H.at(-1).caja=caja(S,1.3-SALE,1.42,y-.105,y,z0,z1,o?.floja?'floja':'canto')};
 dI(-3.9,-2.7,11.15);dD(-3.9,-2.7,12.25);dI(-3.8,-2.8,13.4);dD(-3.9,-2.8,14.5,flo);dI(-3.9,-2.7,15.6);dD(-3.9,-2.8,16.75);dD(-3.7,-2.7,17.4);dD(-3.9,-2.9,18.1);dD(-3.8,-2.8,18.5);
 // largo: cantos, un descanso, la esquina y la cara este
 canto(M,4.4,1.7,3.4,11.0);canto(M,4.4,2.3,3.9,11.68);canto(M,4.4,1.8,3.2,12.35);caja(S,1.9,4.4,12.7,13.05,-5.3,-4.4,'repisa');H.push({a:[2.0,13.05,-5.3],b:[4.3,13.05,-5.3],n:M,y:13.05,borde:true});
 canto(M,4.4,2.4,4.4,15.0);canto(M,4.4,3.0,4.53,15.65);canto(E_,4.4,-4.53,-2.6,15.65);tronco(E_,4.4,-.2,16.45,1.35,2.65);canto(E_,4.4,2.6,4.0,17.0);canto(E_,4.4,1.9,3.3,17.65);canto(E_,4.4,2.3,3.5,18.3);
 // ---- tercer cuerpo: 6,2 × 6,2, de 19 a 29
 caja(S,-3.1,3.1,19,29,-3.1,3.1);for(const n of[O,E_,M,T])filo(n,3.1,-3.0,3.0,29);
 canto(M,3.1,-.6,1.4,21.0);canto(M,3.1,-1.6,.2,21.65);canto(M,3.1,-3.23,-1.0,22.3);canto(O,3.1,-3.23,-1.3,22.3);canto(O,3.1,-2.0,-.9,22.95,flo);canto(O,3.1,.85,2.2,22.95);canto(O,3.1,1.5,2.6,23.6);
 caja(S,-4.0,-3.1,23.95,24.3,1.2,3.1,'repisa');H.push({a:[-4.0,24.3,1.3],b:[-4.0,24.3,3.0],n:O,y:24.3,borde:true});
 canto(O,3.1,1.5,2.6,26.2);canto(O,3.1,1.2,2.0,27.5,flo);canto(O,3.1,.9,1.7,28.2);
 canto(O,3.1,2.7,3.23,26.2);canto(T,3.1,-3.23,-1.6,26.2);canto(T,3.1,-2.6,-1.4,26.85);tronco(T,3.1,.6,27.3,1.0,1.8,1);canto(T,3.1,2.2,3.23,27.75);canto(T,3.1,1.5,2.8,28.4);
 // arriba: almenas rotas
 for(const[x,z,h]of[[-2.75,-2.75,1.1],[2.75,-2.75,.7],[2.75,2.75,1.35],[-2.75,2.75,.45]])caja(S,x-.35,x+.35,29,29+h,z-.35,z+.35);
 for(const h of H){h.L=Math.hypot(h.b[0]-h.a[0],h.b[2]-h.a[2]);h.t=[(h.b[0]-h.a[0])/h.L,(h.b[2]-h.a[2])/h.L]}
 // descansos: adonde se vuelve si se cae. [x,y,z,rumbo], de abajo arriba
 const R=[[-8.2,0,1.6,Math.PI/2],[-6.45,4.05,4.6,Math.PI/2],[-5.2,9,2.6,Math.PI],[-5.2,9,-5.1,Math.PI/2],[0,9,-5.2,0],[3.2,13.05,-4.85,0],[2.8,19,-3.75,-Math.PI/2],[-3.55,24.3,2.2,Math.PI/2],[0,29,0,Math.PI+.5]];
 return{S,H,R,alto:29}}
