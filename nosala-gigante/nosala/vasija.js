// El cuento del gigante, pintado en la panza de una vasija de figuras rojas que gira a la luz del fuego. Las figuras se dibujan con cuentas en un lienzo 2D
// (como mucho 22 veces por segundo y solo el trozo que se ve) y el lienzo se pega al barro: una pieza de torno con su barniz, alumbrada por las llamas.
import * as T from 'three';
// ================= las figuras =================
const NG='#120e0c', BA='#d9713a', RO='#8e2a20', BL='#f0e2c6', OR='#e8b04a', LN='#1a100b';
const ad=(a,b)=>[a[0]+b[0],a[1]+b[1]], lerp=(a,b,t)=>a+(b-a)*t, lp=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
const cl=(t,a=0,b=1)=>Math.max(a,Math.min(b,t)), ss=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)}, rad=d=>d*Math.PI/180;
const rot=(p,a)=>{const c=Math.cos(a),s=Math.sin(a);return[p[0]*c-p[1]*s,p[0]*s+p[1]*c]};
let c,tex; // donde se pinta, y los desconchones del barniz
function liso(P,cerr=true){const n=P.length;if(cerr){c.moveTo(...lp(P[n-1],P[0],.5));for(let i=0;i<n;i++)c.quadraticCurveTo(...P[i],...lp(P[i],P[(i+1)%n],.5));c.closePath()}
 else if(n<3){c.moveTo(...P[0]);c.lineTo(...P[n-1])}else{c.moveTo(...P[0]);for(let i=1;i<n-1;i++)c.quadraticCurveTo(...P[i],...(i<n-2?lp(P[i],P[i+1],.5):P[n-1]))}}
function forma(P,f,o={}){c.beginPath();o.recto?(P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p)),c.closePath()):liso(P);c.fillStyle=f;c.strokeStyle=o.st||LN;c.lineWidth=o.w||1.5;c.lineJoin='round';c.stroke();c.fill()}
function raya(P,w=.7,col=LN){c.beginPath();liso(P,false);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke()}
const itp=(T,s)=>{for(let i=1;i<T.length;i++)if(s<=T[i][0])return lerp(T[i-1][1],T[i][1],(s-T[i-1][0])/(T[i][0]-T[i-1][0]));return T[T.length-1][1]};
function miembro(A,J,B,f,b,col){ // tubo con músculo: f delante, b detrás
 const n=16,C=[],F=[],K=[];for(let i=0;i<=n;i++){const s=i/n,t=s*2;let p=t<1?lp(A,J,t):lp(J,B,t-1);const q=Math.max(0,1-Math.abs(t-1)/.3);if(q>0){const m=lp(lp(A,J,.72),lp(J,B,.28),.5);p=lp(p,m,q*q*.35)}C.push(p)}
 for(let i=0;i<=n;i++){const a=C[Math.max(0,i-1)],d=C[Math.min(n,i+1)];let x=d[0]-a[0],y=d[1]-a[1],l=Math.hypot(x,y)||1;const nx=-y/l,ny=x/l,s=i/n;F.push([C[i][0]+nx*itp(f,s),C[i][1]+ny*itp(f,s)]);K.push([C[i][0]-nx*itp(b,s),C[i][1]-ny*itp(b,s)])}
 forma([...F,...K.reverse()],col)}
function ik(A,B,l1,l2,s){let x=B[0]-A[0],y=B[1]-A[1],d=Math.min(Math.hypot(x,y),l1+l2-.05);const a=Math.atan2(y,x),k=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return ad(A,[Math.cos(a+s*k)*l1,Math.sin(a+s*k)*l1])}
const PF=[[0,9.5],[.25,9.5],[.48,6.6],[.62,5.4],[.85,3.8],[1,3.2]],PB=[[0,10],[.25,8],[.46,5.6],[.64,8.2],[.85,4],[1,3.2]],AF=[[0,2.6],[.05,5.6],[.12,6.6],[.25,5.6],[.5,4],[.64,4.8],[.9,2.8],[1,2.6]],AB=[[0,2.6],[.05,5.6],[.12,6.6],[.25,5.2],[.5,4.2],[.64,4.4],[.9,2.8],[1,2.6]];
function pierna(H,A,fa,col,bota){const K=ik(H,A,46,43,1);miembro(H,K,A,PB.map(q=>[q[0],q[1]]) && PF,PB,col);
 raya([ad(K,[4.5,4]),ad(K,[6,0]),ad(K,[3.5,-4])],.8);raya([lp(K,A,.2),lp(K,A,.5).map((v,i)=>v+(i?0:-3)),lp(K,A,.8)],.6);
 const f=[[-3,5],[-6.5,-1],[-6,-6],[3,-6.4],[13,-6.6],[21,-6],[20.5,-2.6],[11,.6],[3.6,5.5]].map(p=>ad(A,rot(p,fa)));forma(f,bota||col);
 if(bota){const q=lp(K,A,.55);forma([[-5.5,0],[5,0],[4,-14],[-4,-14]].map(p=>ad(lp(K,A,.6),p)),bota)}
 else raya([[15,-3.4],[20,-4.4]].map(p=>ad(A,rot(p,fa))),.6);return K}
function brazo(S,[a1,a2,mano,ma=0],col){const d=(a,l)=>[Math.sin(rad(a))*l,-Math.cos(rad(a))*l];const E=ad(S,d(a1,30)),W=ad(E,d(a1+a2,26));miembro(S,E,W,AF,AB,col);const a=rad(a1+a2-90+ma);
 const T=p=>ad(W,rot(p,a));
 if(mano=='abierta'){forma([[-1,2.8],[6,4.4],[8,3.4],[8,-2.4],[5,-3.4],[-1,-2.6]].map(T),col);for(const[y,k,l]of[[3,.10,9],[1.2,.03,10],[-.6,-.05,9.6],[-2,-.16,8]]){const p=T([7,y]),q=T([7+l*Math.cos(k),y+l*Math.sin(k)]);c.lineCap='round';c.beginPath();c.moveTo(...p);c.lineTo(...q);c.strokeStyle=LN;c.lineWidth=3.1;c.stroke();c.strokeStyle=col;c.lineWidth=2;c.stroke()}
  const p=T([2,3]),q=T([7,8.6]);c.beginPath();c.moveTo(...p);c.lineTo(...q);c.strokeStyle=LN;c.lineWidth=3.4;c.stroke();c.strokeStyle=col;c.lineWidth=2.3;c.stroke()}
 else{forma([[-1,2.8],[5,4.4],[9,2.6],[9,-2.6],[5,-4.4],[-1,-2.8]].map(T),col);for(const x of[4.5,6.6])raya([T([x,-3.4]),T([x+.5,1.2])],.55)}
 return{E,W,G:T([5,0])}}
function cabeza(N,a,o){const h=o.piel,T=p=>ad(N,rot([p[0]*(o.kh||1),p[1]*(o.kh||1)],a));
 const G=o.ciclope!==undefined,P=(G?[[-7.5,-6],[-8,3],[-11.5,12],[-11,22],[-4,30],[5,31],[11.4,27.6]]:[[-7.5,-6],[-8,3],[-11.5,12],[-10,22],[-3,26.6],[4,26.4],[8.6,23]]).map(T);
 c.beginPath();c.moveTo(...P[0]);for(let i=1;i<P.length-1;i++)c.quadraticCurveTo(...P[i],...lp(P[i],P[i+1],.5));c.lineTo(...T(G?[11.9,23]:[9.6,21]));
 const R=p=>c.lineTo(...T(p)),Q=(p,q)=>c.quadraticCurveTo(...T(p),...T(q));
 G?Q([12.1,18],[10.6,16]):Q([10.6,18],[11.2,16.6]);R([15.6,10.6]);Q([15.6,9.2],[12.6,9.2]);Q([12.4,8.2],[13.8,7.4]);Q([13.4,6.4],[12.2,6.3]);Q([13.4,5.6],[12.8,4.6]);Q([11.2,4],[11.6,2.6]);Q([12,-.6],[8,-.8]);Q([4,-.4],[2.5,.6]);Q([3.4,-4],[5,-8]);c.closePath();c.strokeStyle=LN;c.lineWidth=1.6;c.stroke();c.fillStyle=h;c.fill();
 // ojo, ceja, boca, oreja
 if(G){const k=o.ciclope;c.beginPath();c.moveTo(...T([-.4,18.8]));Q([5.6,19+12.4*k],[11.9,19.6]);Q([6,19-10*k],[-.4,18.8]);c.fillStyle=BL;c.fill();c.strokeStyle=LN;c.lineWidth=1.4;c.stroke();if(k>.15)for(const[q,x,col]of[[3.6,7.3,RO],[1.8,7.9,LN]]){c.beginPath();c.arc(...T([x,19.3]),q*Math.min(1,k*1.2),0,7);c.fillStyle=col;c.fill();c.strokeStyle=LN;c.lineWidth=.6;c.stroke()}}
 else if(o.tuerto){raya([[5.6,14.6],[8.2,13.6],[10.6,14.4]].map(T),1);raya([[8.6,18.6],[7.8,14],[8.6,10]].map(T),.8,RO)}
 else{c.beginPath();c.moveTo(...T([5,14.4]));Q([8,17.4],[11,14.8]);Q([8.4,12.8],[5,14.4]);c.fillStyle=BL;c.fill();c.strokeStyle=LN;c.lineWidth=.9;c.stroke();c.beginPath();c.arc(...T([8.8,14.9]),1.25,0,7);c.fillStyle=LN;c.fill()}
 if(o.quema)quemado(p=>T([p[0]-.4,p[1]+1.9]),o.quema);
 const ce=o.ceja||0;if(G)raya([[-.8,25],[5.6,27.8-ce*.5],[12,25.4-ce]].map(T),2.3);else raya([[4.4,17.4+ce*.6],[7.6,19.2],[11,17.6-ce]].map(T),1.05);raya([[12.8,6.4],[9.8,6.2+(o.boca||0)]].map(T),.8);raya([[12.6,9.4],[11.8,10.4]].map(T),.6);
 // pelo
 const pel=o.pelo||NG,rz=o.riz;let L=G?[[7.4,29],[5,32.6],[-4,32.6],[-12.4,26],[-13.6,14],[-10.8,5],[-8.6,o.melena?-4:1],[-4.6,o.melena?-2:3],[-3.4,8],[-2.8,11],[-1.2,13],[-2.2,19],[-1.4,26],[3,29]]:[[8.8,21.4],[9.2,24.4],[4,28.6],[-4,28.8],[-11.6,24],[-13.4,14],[-10.8,5],[-8.6,o.melena?-4:1],[-4.6,o.melena?-2:3],[-3.4,8],[-1.6,11],[1.4,13],[1.8,18],[5,20.6]];
 c.beginPath();liso(L.map(T));c.strokeStyle=o.contorno||BA;c.lineWidth=2.1;c.stroke();c.fillStyle=pel;c.fill();
 if(rz){const RZ=G?[[8,29.6],[5,32],[.6,33.4],[-4.4,32.8],[-9,30],[-12.6,25.4],[-14,19.6],[-14,13.6],[-12.2,8.4],[-10.4,3.6],[-8.6,-1.4]]:[[8,25],[5,28],[1,29.6],[-4,29.4],[-8.6,27.4],[-12,23.4],[-13.8,18.6],[-13.8,13.4],[-12.2,8.4],[-10.4,3.6],[-8.6,-1.4],[8.8,21.6],[6,21]];
  for(const[x,y]of RZ){c.beginPath();c.arc(...T([x,y]),2.5,0,7);c.strokeStyle=o.contorno||BA;c.lineWidth=1.5;c.stroke()}
  for(const[x,y]of RZ){c.beginPath();c.arc(...T([x,y]),2.4,0,7);c.fillStyle=pel;c.fill()}}
 for(let i=G?2:0;i<7;i++){const u=i/6;raya([[lerp(4,-8,u),(G?29:26)-u*3],[lerp(4,-9,u)*.9-.6,lerp(22,10,u)]].map(T),.5,'#7a3f22')}
 if(!o.casco){c.beginPath();c.ellipse(...T([-1.2,11.6]),2,3.1,a+.2,0,7);c.fillStyle=h;c.fill();c.strokeStyle=LN;c.lineWidth=.8;c.stroke();raya([[-1.8,13],[-.4,12.2],[-1.2,10.4]].map(T),.6)}
 if(o.barba){forma([[1.6,11],[3,7],[7,8.6],[10,9.6],[13.4,8.6],[12.6,7.2],[10,7.4],[9.4,5.4],[12,4.6],[13.2,1],[o.barba>1?12.5:11,o.barba>1?-7:-3.4],[5,-3],[.6,3]].map(T),pel,{st:o.contorno||BA,w:1.3});for(let i=0;i<5;i++)raya([[3+i*1.7,5-i*.3],[5+i*1.6,-1-(o.barba>1?i*.7:0)]].map(T),.45,'#7a3f22')}
 if(o.casco){forma([[9.8,17.6],[10.6,23],[5,30],[-4,31],[-12.4,26],[-14,15],[-12,5],[-7.6,4],[-6,12],[1,13.4],[2.6,6],[6,7],[5.6,17]].map(T),o.casco,{w:1.4});raya([[10,18.6],[0,19.6],[-13.4,16]].map(T),.8);
  forma([[9,28],[8,36],[-2,40],[-14,36],[-21,24],[-20,12],[-15.4,16],[-13,25],[-4,31.6],[4,31]].map(T),RO,{st:BA,w:1.6});for(let i=0;i<9;i++){const u=i/8;raya([[lerp(6,-15,u),lerp(31,19,u*u)],[lerp(8,-20,u),lerp(36,20,u*u)+Math.sin(u*3)*3]].map(T),.5)}}
 if(o.gorro){forma([[12.6,20],[12,23.4],[7,25],[6,30],[-5,31.4],[-10,26],[-15,23],[-16,19.6],[-8,20.4],[4,21.4]].map(T),o.gorro,{w:1.4});raya([[7,25],[-1,25.6],[-10,25]].map(T),.8)}
}
// el gigante, de frente: un ojo en mitad de la frente, y no hay duda
function careto(N,a,o){const h=o.piel,k=o.ciclope,T=p=>ad(N,rot(p,a)),R=p=>p.map(T),ce=o.ceja||0,rz=[[-10,-5],[-14.6,0],[-17,6],[-18,13],[-16.4,20],[-13,26],[-7.4,30.6],[0,32.4],[7.4,30.6],[13,26],[16.4,20],[18,13],[17,6],[14.6,0],[10,-5]];
 for(const p of rz){c.beginPath();c.arc(...T(p),3.6,0,7);c.strokeStyle=BA;c.lineWidth=1.7;c.stroke()}forma(R([[-14,-3],[-17,14],[-13,27],[0,33],[13,27],[17,14],[14,-3],[0,-9]]),NG,{st:NG});for(const p of rz){c.beginPath();c.arc(...T(p),3.4,0,7);c.fillStyle=NG;c.fill();c.beginPath();c.arc(...T(p),1.5,.4,4.6);c.strokeStyle='#7a3f22';c.lineWidth=.6;c.stroke()}
 for(const s of[-1,1])forma(R([[s*10.6,9],[s*13.4,10],[s*14,15.6],[s*10.8,16]]),h,{w:1});
 forma(R([[-10.4,5],[-11.2,15],[-10.2,24],[-5,29],[5,29],[10.2,24],[11.2,15],[10.4,5],[0,-2]]),h);
 forma(R([[-11.2,12],[-8,8.4],[-3.6,9],[0,8],[3.6,9],[8,8.4],[11.2,12],[11,0],[7,-9],[0,-14],[-7,-9],[-11,0]]),o.pelo||NG,{st:BA,w:1.3});for(let i=0;i<7;i++){const x=-7.5+i*2.5;raya(R([[x,3-Math.abs(x)*.1],[x*1.02+.8,-2],[x*.86,-7.6+Math.abs(x)*.34]]),.55,'#7a3f22')}
 forma(R([[-3.4,5.4],[0,6],[3.4,5.4],[0,3.4-(o.boca||0)]]),RO,{w:.8});
 raya(R([[-2.2,16],[-2.6,12.4],[-3.9,10.4],[-1.8,9.7],[0,9.3],[1.8,9.7],[3.9,10.4],[2.6,12.4],[2.2,16]]),1);for(const s of[-1,1]){raya(R([[s*5.4,12.4],[s*7.4,10.8]]),.6);raya(R([[s*4.4,15.2],[s*7.4,14.4],[s*9.4,15.4]]),.6)}
 c.beginPath();c.moveTo(...T([-9,20.4]));c.quadraticCurveTo(...T([0,20.4+12*k]),...T([9,20.4]));c.quadraticCurveTo(...T([0,20.4-10*k]),...T([-9,20.4]));c.fillStyle=BL;c.fill();c.strokeStyle=LN;c.lineWidth=1.5;c.stroke();
 if(k>.15){c.save();c.clip();const m=o.mira||0;for(const[q,col]of[[4.3,LN],[3.7,RO],[1.9,LN]]){c.beginPath();c.arc(...T([m,20.7]),q,0,7);c.fillStyle=col;c.fill()}c.beginPath();c.arc(...T([m+1.2,22]),.7,0,7);c.fillStyle=BL;c.fill();c.restore()}else raya(R([[-9,20.4],[0,19.4],[9,20.4]]),1.5);
 raya(R([[-9.8,24+ce*.3],[-5,26.6+k*.8],[0,27+k*.8-ce*.6],[5,26.6+k*.8],[9.8,24+ce*.3]]),2.4)}
// dónde cae de verdad un punto del cuerpo: para que la estaca entre en el ojo y las manos lleguen adonde van
const marco=o=>{const le=rad(-(o.inc||0)),H=[o.hx||0,o.cad||95],e=o.e||1,d=o.dir||1,y=o.y||0;return{le,U:p=>ad(H,rot(p,le)),fuera:p=>[o.x+d*e*p[0],y+e*p[1]],dentro:p=>[(p[0]-o.x)/(d*e),(p[1]-y)/e]}},OJO=[6.4,19.2],
 ojo_=(o,q=OJO)=>{const m=marco(o);return m.fuera(ad(m.U([.5,58]),rot(q,m.le+rad(o.cab||0))))},
 /** ángulos del brazo que lleva la mano a P. tras = el de detrás; s = lado del codo; f = la palma, apoyada con esta inclinación */
 alcanza=(o,P,{tras=0,s=-1,f=null,mano='puno'}={})=>{const m=marco(o),S=m.U([tras?-9:9,45]),B=f===null?m.dentro(P):ad(m.dentro(P),rot([-7,0],rad(f))),E=ik(S,B,30,f===null?31:26,s),g=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI+90,a1=g(S,E),a2=g(E,B)-a1;return[a1,a2,mano,f===null?0:f-(a1+a2-90)]};
function estrella(p,r,n,col){for(let i=0;i<n;i++){const a=i/n*6.283,L=i%2?.62:1;forma([[p[0]+Math.cos(a)*r*L,p[1]+Math.sin(a)*r*L],[p[0]+Math.cos(a+.16)*r*.3,p[1]+Math.sin(a+.16)*r*.3],[p[0]+Math.cos(a-.16)*r*.3,p[1]+Math.sin(a-.16)*r*.3]],col,{recto:1,w:.5})}c.beginPath();c.arc(...p,r*.2,0,7);c.fillStyle=col;c.fill()}
// o: x,dir,e(escala) · pie: [xf,yf,af,xb,yb,ab] · cad(altura cadera) · inc(inclinación) · cab · bF,bB:[hombro,codo,mano,giro]
function figura(o){c.save();c.translate(o.x,o.y||0);c.scale((o.dir||1)*(o.e||1),o.e||1);if(o.giro){c.translate(0,o.py||0);c.rotate(o.giro);c.translate(0,-(o.py||0))}
 const pi=o.piel||BA,H=[o.hx||0,o.cad||95],le=rad(-(o.inc||0)),U=p=>ad(H,rot(p,le)),[xf,yf,af,xb,yb,ab]=o.pie||[10,7,0,-9,7,0],SF=U([9,45]),SB=U([-9,45]),HF=ad(H,[2,-1]),HB=ad(H,[-2,-1]);const vi=o.viento||0,q=o.q||0;
 if(o.solo){brazo(SF,o.bF,pi);c.restore();return}   // solo el brazo de delante: para cuando la mano va por encima de otro
 const ropa=o.ropa,tc=o.tela||BA,bo=o.borde||RO;
 if(o.capa){const w=o.vuelo||0;const Pq=[U([10,50]),U([2,56]),U([-10,53]),U([-19-w*.35,34]),[H[0]-22-w*.9+Math.sin(q)*2,H[1]-8+w*.25],[H[0]-26-w*1.35+Math.sin(q+.7)*3,H[1]-38+w*.62],[H[0]-13-w*1.1+Math.sin(q+1)*3,H[1]-44+w*.55],[H[0]-2-w*.5,H[1]-38+w*.2],U([6,10])];forma(Pq,o.capa,{st:BA,w:1.5});for(let i=0;i<4;i++){const u=.18+i*.2;raya([lp(Pq[2],Pq[0],u*.5),lp(Pq[4],Pq[8],u),lp(Pq[5],Pq[7],u)],.8,NG)}}
 if(o.atras)o.atras(U,H);
 const bb=o.bB&&brazo(SB,o.bB,pi);if(o.enB&&bb)o.enB(bb.G,bb.W);
 pierna(HB,[xb,yb],ab,pi,o.bota);const KF=pierna(HF,[xf,yf],af,pi,o.bota);const KB=ik(HB,[xb,yb],46,43,1);
 // cuello y tronco
 forma([[-5,60],[-5.5,48],[7,48],[5,60]].map(U),pi);
 const TR=[[-10.5,-6],[-10,6],[-8.8,18],[-12.6,34],[-15.5,45],[-11,51],[-5,53.5],[5,53.5],[11,51],[15.5,45],[13,34],[9,19],[9.4,8],[10.5,-5]].map(U);forma(TR,ropa=='nada'?pi:tc);
 if(ropa=='corta'||ropa=='coraza'){const z=H[1]-(o.lar||36),xF=Math.max(lp(HF,KF,.75)[0],lp(HB,KB,.75)[0])+11,xB=Math.min(lp(HF,KF,.75)[0],lp(HB,KB,.75)[0])-11-vi;const n=9,D=[];for(let i=0;i<=n;i++){const u=i/n;D.push([lerp(xB,xF,u),z+(i%2?2.4:-1.6)+Math.sin(q+u*5)*1.3])}
  c.beginPath();c.moveTo(...U([-9.4,13]));c.quadraticCurveTo(...U([-12,2]),...D[0]);D.forEach(p=>c.lineTo(...p));c.quadraticCurveTo(...U([12,2]),...U([9.6,13]));c.closePath();c.strokeStyle=LN;c.lineWidth=1.5;c.stroke();c.fillStyle=tc;c.fill();
  for(let i=1;i<n;i++)raya([U([lerp(-8,8.4,i/n),11]),lp(U([lerp(-10,10,i/n),4]),D[i],.45),lp(D[i],D[i],1)],i%2?.95:.55);
  c.beginPath();D.forEach((p,i)=>i?c.lineTo(p[0],p[1]+3.4):c.moveTo(p[0],p[1]+3.4));c.strokeStyle=bo;c.lineWidth=3.2;c.stroke();
  forma([[-9.6,15],[9.8,15.6],[9.9,11.4],[-9.8,10.6]].map(U),bo,{w:1});
  if(ropa=='corta')for(const x of[-7,-3,1.5,6])raya([U([x*1.25,49]),U([x*1.1,32]),U([x,16])],.6);
  else{raya([U([-12.6,36]),U([0,31]),U([13,36])],.9);raya([U([0,50]),U([.4,32])],.7);estrella(U([1,25]),5,8,OR);for(let i=0;i<7;i++)forma([[-9+i*2.8,9],[-6.4+i*2.8,9],[-6.2+i*3.1,-5],[-9.4+i*3.1,-5]].map(U),i%2?BL:tc,{recto:1,w:.8})}
  if(ropa=='corta')raya([U([-6,53]),U([1,47]),U([7,53])],.9)}
 if(ropa=='larga'){const z=o.lar||15,xF=Math.max(xf,xb)+11+Math.max(0,vi*.2),xB=Math.min(xf,xb)-9-vi,mF=Math.max(KF[0],KB[0])+13,mB=Math.min(KF[0],KB[0])-11-vi*.4;const zc=u=>z+Math.sin(q*1+u*7)*1.4+(u-.5)*2;
  const n=8,D=[];for(let i=0;i<=n;i++){const u=i/n;D.push([lerp(xB,xF,u),zc(u)+(i%2?1.6:-1.2)])}
  c.beginPath();c.moveTo(...U([-12.6,36]));c.bezierCurveTo(...U([-17,6]),mB,60,...D[0]);D.forEach(p=>c.lineTo(...p));c.bezierCurveTo(mF+1,50,...U([14,8]),...U([13.4,36]));c.quadraticCurveTo(...U([15.5,47]),...U([4,54]));c.lineTo(...U([-4,54]));c.quadraticCurveTo(...U([-16,49]),...U([-12.6,36]));c.closePath();c.strokeStyle=LN;c.lineWidth=1.5;c.stroke();c.fillStyle=tc;c.fill();
  for(let i=1;i<n;i++){const u=i/n;raya([U([lerp(-10,9,u),lerp(20,6,u)]),lp([mB,60],[mF,56],u),D[i]],i%2?1:.55)}
  c.beginPath();D.forEach((p,i)=>i?c.lineTo(p[0],p[1]+3.6):c.moveTo(p[0],p[1]+3.6));c.strokeStyle=bo;c.lineWidth=3;c.stroke();
  // vuelta del manto sobre el hombro
  forma([[-12,52],[-3,54.4],[6,40],[13.4,20],[12.6,8],[4,16],[-8,24],[-13.6,34]].map(U),tc,{w:1.3});for(let i=0;i<5;i++){const u=i/4;raya([[lerp(-11.4,-4,u),51],[lerp(-9,2.6,u),lerp(32,40,u)],[lerp(6,12.6,u),lerp(15,19,u)]].map(U),i%2?.95:.55)}raya([[-13,33],[-7,22.6],[4,14.6],[12.6,7]].map(U),2,bo)}
 if(ropa=='nada'){raya([U([-1,46]),U([0,30]),U([.5,12])],.7);raya([U([-11,36]),U([-4,33]),U([0,36]),U([5,33]),U([12,36])],.9)}
 {const N=U([.5,58]),a=le+rad(o.cab||0),q={piel:pi,...o.cara},f=q.frente||0,w=f<.5?1-f*1.5:.25+(f-.5)*1.5;if(f>0){c.save();c.translate(...N);c.scale(w,1);c.translate(-N[0],-N[1])}f<.5?cabeza(N,a,q):careto(ad(N,[1,0]),a*.5,q);if(f>0)c.restore()}
 if(o.sangre>0){const p=U([6,30]);for(const[x,l]of[[0,34],[3,22],[-3,27]]){raya([ad(p,[x,0]),ad(p,[x+1,-l*o.sangre*.5]),ad(p,[x,-l*o.sangre])],2.2,RO)}c.beginPath();c.arc(...p,3.4,0,7);c.fillStyle=RO;c.fill()}
 const bf=o.bF&&!o.sinF&&brazo(SF,o.bF,pi);
 if(o.manga&&bf){forma([ad(SF,[-7.4,5]),ad(SF,[6,5.6]),ad(lp(SF,bf.E,.5),[6,0]),ad(lp(SF,bf.E,.5),[-6,-1])],tc,{w:1.2})}
 if(o.enF&&bf){o.enF(bf.G,bf.W);brazo(SF,o.bF,pi);if(o.manga)forma([ad(SF,[-7.4,5]),ad(SF,[6,5.6]),ad(lp(SF,bf.E,.5),[6,0]),ad(lp(SF,bf.E,.5),[-6,-1])],tc,{w:1.2})}
 c.restore()}
// andar sin patinar: el pie apoyado se queda quieto en el suelo
function paso(d,zan=44,alz=11){const u=(d/(zan*2)%1+1)%1,f=u=>{u%=1;const ap=.58;if(u<ap){const k=u/ap;return[lerp(zan*.58,-zan*.58,k),7+(k>.8?(k-.8)*22:0),k>.8?-(k-.8)*2.2:0]}const k=(u-ap)/(1-ap);return[lerp(-zan*.58,zan*.58,k*k*(3-2*k)),7+Math.sin(k*Math.PI)*alz+(1-k)*4.4*(1-k),lerp(-.5,.28,k)]};const a=f(u),b=f(u+.5);return{pie:[...a,...b],cad:6+Math.sqrt(7700-(.58*zan)**2)+Math.cos(u*4*Math.PI)*1.6,sw:Math.sin(u*2*Math.PI),u}}

function rng(s){return()=>{s=(s*16807)%2147483647;return s/2147483647}}
// grietas: nacen en la herida
const GR=(()=>{const r=rng(1234),L=[];const rama=(x,y,a,l,n,t0)=>{const P=[[x,y]];let t=t0;for(let i=0;i<n;i++){a+=(r()-.5)*1.15;x+=Math.cos(a)*l;y+=Math.sin(a)*l;P.push([x,y]);if(r()<.22&&n>4)rama(x,y,a+(r()<.5?-1:1)*(.6+r()*.6),l*.8,n-3-(r()*2|0),t0+(i+1)/14)}L.push({P,t0,n})};for(let i=0;i<6;i++)rama(0,0,i/6*6.283+r()*.6,30,11,0);return L})();
function grietas(x,y,k,s){c.save();c.translate(x,y);c.lineJoin='round';for(const[w,col,kk]of[[2.6,'#a85a30',k],[1.3,'#050302',k],[2,'#b02a1d',s]]){c.beginPath();for(const g of GR){const m=(kk-g.t0)*14;if(m<=0)continue;c.moveTo(...g.P[0]);for(let i=1;i<g.P.length;i++){if(m>=i)c.lineTo(...g.P[i]);else{c.lineTo(...lp(g.P[i-1],g.P[i],cl(m-i+1)));break}}}c.strokeStyle=col;c.lineWidth=w;c.stroke()}c.restore()}
function cenefas(a,b){c.lineCap='butt';const ln=(y,w)=>{c.fillStyle=BA;c.fillRect(a,y,b-a,w)};ln(-11,2.2);ln(-15,1);ln(-47,1.8);ln(236,1.8);ln(268,2.2);ln(-4,1.4);
 for(const y0 of[-43,240]){const s=24;c.beginPath();for(let x=Math.floor(a/s)*s;x<b;x+=s){const m=P=>P.forEach((p,i)=>i?c.lineTo(x+p[0]*24,y0+p[1]*24):c.moveTo(x+p[0]*24,y0+p[1]*24));m([[0,0],[0,1],[.82,1],[.82,.25],[.4,.25],[.4,.62],[.58,.62]].map(p=>[p[0]+.06,p[1]]));m([[.06,0],[1.06,0]])}c.strokeStyle=BA;c.lineWidth=2.7;c.lineJoin='miter';c.stroke()}
 let i=Math.floor(a/13);for(let x=i*13;x<b;x+=13,i++){c.beginPath();c.moveTo(x-5,330);c.lineTo(x-5,284);c.quadraticCurveTo(x,266,x+5,284);c.lineTo(x+5,330);c.fillStyle=((i%2)+2)%2?RO:BA;c.fill()}
 for(let x=Math.floor(a/20)*20;x<b;x+=20){c.beginPath();c.moveTo(x-7,-150);c.lineTo(x,-56);c.lineTo(x+7,-150);c.fillStyle=BA;c.fill()}}
const llama_=(x,h,w,col,t,s)=>{const m=Math.sin(t*9+s)*.10+Math.sin(t*14+s*2)*.06,d=Math.sin(t*6+s)*w*.35;h*=1+m;forma([[x-w,4],[x-w*1.1,h*.35],[x-w*.2+d*.4,h*.62],[x-w*.35+d*.7,h*.8],[x+w*.1+d,h],[x+w*.35+d*.6,h*.7],[x+w*.9,h*.42],[x+w,4]],col,{w:1})};
function hoguera(x,t,k=1){c.save();c.translate(x,0);c.scale(k,k);for(const[a,b]of[[[-26,0],[22,13]],[[26,0],[-20,13]],[[-30,3],[30,3]]]){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineCap='round';c.strokeStyle=BA;c.lineWidth=7;c.stroke();c.strokeStyle='#8e4a28';c.lineWidth=4.6;c.stroke()}llama_(0,80,19,RO,t,0);llama_(-7,56,12,BA,t,2);llama_(8,48,10,OR,t,4);llama_(0,32,7,BL,t,5);c.restore()}
function cueva(x0,x1){const r=rng(31),P=[],Q=[];const n=26;for(let i=0;i<=n;i++){const u=i/n,x=lerp(x0,x1,u);const y=232-34*Math.pow(Math.abs(u*2-1),4)*4-r()*9;P.push([x,Math.max(0,y)])}forma([[x0-6,0],...P,[x1+6,0],[x1+60,0],[x1+60,238],[x0-60,238],[x0-60,0]],'#5a2f1c',{st:BA,w:2.4});for(let i=0;i<90;i++){const u=r(),x=lerp(x0-52,x1+52,u);const lim=x<x0||x>x1?0:P[Math.round(cl((x-x0)/(x1-x0))*n)][1]+5;const y=lerp(lim,234,r());c.beginPath();c.arc(x,y,1.5+r()*1.3,0,7);c.fillStyle=BA;c.globalAlpha=.55;c.fill();c.globalAlpha=1}}
function oveja(x,t,d=1){c.save();c.translate(x,0);c.scale(d,1);for(const k of[-15,-9,11,17])forma([[k-1.8,0],[k+1.8,0],[k+2.4,18],[k-2.4,18]],BL,{recto:1,w:1});forma([[-24,16],[-26,30],[-14,39],[8,38],[22,34],[22,20],[10,14],[-10,13]],BL,{w:1.5});for(let i=0;i<13;i++){c.beginPath();c.arc(-19+(i%7)*6,20+(i/7|0)*9+(i%2)*3,3,0,4.5);c.strokeStyle=LN;c.lineWidth=.8;c.stroke()}const y=Math.sin(t*1.3+x)*2;forma([[20,26+y],[22,38+y],[30,40+y],[40,32+y],[39,28+y],[30,27+y]],BL,{w:1.4});raya([[24,38+y],[17,40+y],[16,33+y],[21,32+y]],2,OR);c.beginPath();c.arc(31,35+y,1.1,0,7);c.fillStyle=LN;c.fill();c.restore()}
// ---- piezas de este cuento ----
function quemado(T,k){c.globalAlpha=k;forma([[.6,20],[4,22.6],[9,22],[12.6,18.6],[11.4,14],[6.6,12.2],[2,13.4]].map(T),RO,{st:LN,w:1});raya([[1.6,17.2],[4.4,16.2],[8.2,16.6],[11.6,17.4]].map(T),1.5);for(const[a,b]of[[[3.4,18.4],[3,21.4]],[[6.4,18.6],[6.6,22]],[[9.4,18.4],[10.4,21]],[[4,14.6],[3,12.6]],[[8,14.4],[8.6,12]]])raya([T(a),T(b)],.8,OR);c.globalAlpha=1}
const roca=(P,s=31)=>{forma(P,'#5a2f1c',{st:BA,w:2.2});const r=rng(s);let x0=1e9,x1=-1e9,y1=0;for(const[x,y]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);y1=Math.max(y1,y)}c.save();c.beginPath();liso(P);c.clip();c.fillStyle=BA;c.globalAlpha=.5;for(let i=0;i<(x1-x0)*y1/420;i++){c.beginPath();c.arc(lerp(x0,x1,r()),r()*y1,1.4+r()*1.3,0,7);c.fill()}c.restore()};
// cueva con la boca a un lado: d=1 boca a la izquierda, -1 a la derecha
function boca_(x0,x1,d){const X=u=>d>0?lerp(x0,x1,u):lerp(x1,x0,u),r=rng(17),P=[[X(-.10),242],[X(-.115),178],[X(-.05),131],[X(.02),140]];for(let i=0;i<=11;i++){const u=.08+i/11*.80;P.push([X(u),205-70*Math.pow(1-Math.min(1,u*2.2),2)-r()*11])}P.push([X(.95),130],[X(1),50],[X(1),-4],[X(1.18),-4],[X(1.18),242]);roca(P,23)}
const astro=(x,y,r)=>{for(let i=0;i<4;i++){const a=i*Math.PI/4;raya([[x-Math.cos(a)*r,y-Math.sin(a)*r],[x+Math.cos(a)*r,y+Math.sin(a)*r]],i%2?.7:1.2,BL)}},cielo=(L,t)=>L.forEach(([x,y,r],i)=>astro(x,y,r*(.8+.2*Math.sin(t*1.7+i*2.1))));
// carnero de los grandes: anda de verdad, y puede llevar a alguien debajo
function carnero(x,t,k,{v=0,bajo=0,mira=0}={}){c.save();c.translate(x,0);c.scale(k,k);const d=v*t/k,bo=8.6+(v?Math.abs(Math.sin(d/22*Math.PI*2))*.9:Math.sin(t*1.5)*.35),pt=(X,f,b)=>{const u=((d/22+f)%1+1)%1,a=u<.6?lerp(5.5,-5.5,u/.6):lerp(-5.5,5.5,(u-.6)/.4),h=u<.6?0:Math.sin((u-.6)/.4*Math.PI)*3.4,q=v?1:0;miembro([X,24+bo],[X-1.2+a*q*.35,16+h*q*.5],[X+a*q,3+h*q],[[0,4.4],[.5,2],[1,1.6]],[[0,4.4],[.5,2],[1,1.6]],b);forma([[-2,1.4],[2,1.4],[3.4,-2.8],[-2.2,-2.8]].map(p=>ad([X+a*q,3+h*q],p)),NG,{recto:1,st:BA,w:.8})};
 pt(-13,.5,'#cdbd9c');pt(15,0,'#cdbd9c');
 c.save();c.translate(0,bo);forma([[-25,22],[-28,32],[-20,43],[-6,46],[8,46],[21,41],[25,30],[21,20],[8,17.4],[-10,17]],BL,{w:1.3});
 c.save();c.beginPath();liso([[-25,22],[-28,32],[-20,43],[-6,46],[8,46],[21,41],[25,30],[21,20],[8,17.4],[-10,17]]);c.clip();for(let j=0;j<6;j++)for(let i=0;i<10;i++){const X=-26+i*5.6+(j%2)*2.8,Y=19+j*5.2;c.beginPath();c.arc(X,Y,2.7,.2,4.6);c.strokeStyle='#8a6a45';c.lineWidth=.75;c.stroke()}c.restore();
 raya([[-26,33],[-31,28],[-29.5,21]],3.4,LN);raya([[-26,33],[-31,28],[-29.5,21]],2.2,BL);
 // cabeza: baja o se vuelve hacia quien le habla
 c.save();c.translate(20,37);c.rotate(rad(mira));c.translate(-20,-37);forma([[15,30],[17,43],[25,47],[31,46],[39,39],[42.6,34.6],[41,31.4],[35,31.6],[28,34],[23,28]],BL,{w:1.3});raya([[41.6,34],[37.6,34]],.7);c.beginPath();c.arc(33.6,40.6,1.25,0,7);c.fillStyle=LN;c.fill();raya([[31.6,42.6],[34.6,43]],.7);
 const cu=[[27,45.6],[20,50.6],[12.4,46],[14,36.6],[21.6,33.4],[26.6,37.4],[24.4,41.6],[20.6,40.6]];c.beginPath();liso(cu,false);c.lineCap='round';c.strokeStyle=LN;c.lineWidth=5.6;c.stroke();c.strokeStyle=OR;c.lineWidth=4;c.stroke();for(let i=0;i<7;i++){const a=cu[i],b=cu[i+1],m=lp(a,b,.5),q=nor2(b[1]-a[1],a[0]-b[0]);raya([ad(m,[q[0]*1.9,q[1]*1.9]),ad(m,[-q[0]*1.9,-q[1]*1.9])],.6)}c.restore();c.restore();
 pt(-18,0,BL);pt(20,.5,BL);if(bajo)colgado(t,bajo,bo,k);c.restore()}
const nor2=(x,y)=>{const l=Math.hypot(x,y)||1;return[x/l,y/l]};
// el que va colgado: boca arriba bajo la tripa, las manos hundidas en la lana, las corvas cogidas al lomo y la cabeza fuera, por delante de las patas
function colgado(t,q,bo,k){const e=.62/k,x=1-e*95,y=12.6+bo,L=(a,b)=>[(b-y)/e,(a-x)/e],Z={x:0,y:0},ba=Math.sin(t*2.1+q)*.5,ma=(P,o)=>alcanza(Z,L(...P),o),p1=L(-24,24+bo),p2=L(-20,17+bo);
 figura({...(q===1?OD:{ropa:'corta',tela:q===2?BA:'#8e4a28',borde:q===2?RO:OR,cara:{barba:q-2,riz:1}}),x,y:y+ba*.3,dir:-1,e,giro:Math.PI/2,pie:[p1[0],p1[1],-.5,p2[0],p2[1],-.4],lar:24,cab:-16+ba*4,vuelo:q===1?9+ba*3:0,q:t*1.5,bF:ma([15,33+bo],{s:1}),bB:ma([23,30+bo],{tras:1,s:1})})}
// el gigante sentado en una peña
const asiento=(x,dir,o)=>({...CL,x:x-dir*4,dir,e:1.24,cad:44,pie:[50,7,0,34,7,0],ropa:'corta',tela:'#3b2a20',borde:OR,lar:16,...o,cara:{...CL.cara,...o.cara}}),
 sentado=(x,dir,o)=>{c.save();c.translate(x,0);roca([[-dir*34,-4],[-dir*38,30],[-dir*20,52],[dir*14,50],[dir*26,30],[dir*24,-4]],41);c.restore();figura(asiento(x,dir,o))};
// a qué altura queda el lomo de un carnero, de la cola al hocico (en sus medidas)
const LOMO=[[-30,20],[-26,34],[-20,43],[-6,45.6],[8,45.6],[17,46],[26,49],[33,46],[42,36],[46,20]];
const CL={piel:'#c4632f',cara:{barba:2,riz:1,melena:1,pelo:NG,contorno:BA}},OD={ropa:'corta',tela:BL,capa:RO,cara:{barba:1,riz:1,gorro:OR}};
const tea=(t,r=0)=>G=>{const a=rot([0,1],r),q=k=>[G[0]+a[0]*k,G[1]+a[1]*k];raya([q(-12),q(24)],5,LN);raya([q(-12),q(24)],3.2,'#8e4a28');c.save();c.translate(...q(22));llama_(0,30,8,RO,t,1);llama_(0,20,5.4,OR,t,3);llama_(0,11,3,BL,t,5);c.restore()};
const ondas=(x,y,t,k,R=150)=>{for(let i=0;i<5;i++){const u=((t*.42+i/5)%1);c.globalAlpha=k*(1-u)*ss(0,.12,u);c.beginPath();c.arc(x,y,8+u*R,-.75,.95);c.strokeStyle=OR;c.lineWidth=2.6-1.4*u;c.stroke()}c.globalAlpha=1};
const mar_=(a,b,y0,t)=>{for(let j=0;j<4;j++){const P=[];for(let i=0;i<=26;i++){const x=lerp(a,b,i/26);P.push([x,y0-j*8+Math.sin(x*.085+t*1.3+j*1.8)*3])}raya(P,j?1.3:2.2,j%2?BA:BL)}};
// ---- las siete escenas: cada una en su tramo del barro. t = segundos de la frase, p = parte de la frase (0 a 1) ----
const ESC=[
 function entra(t,p){cielo([[-330,205,6],[-268,176,4.4],[-372,150,4],[-300,232,4],[-420,214,5]],t);boca_(-205,205,1);hoguera(-22,t,.62);for(const[x,d]of[[186,-1],[148,1]])oveja(x,t+x,d);
  const an=Math.min(1,p/.44),x=lerp(-392,-128,an),q=ss(.44,.52,p),mi=ss(.40,.54,p),A=paso((x+392)/.66,40,9);
  const ab=ss(.47,.58,p),gu=p>.705&&p<.722?.1:1,fr=ss(.50,.57,p)*(1-ss(.80,.86,p));sentado(94,-1,{inc:-6+ab*16+Math.sin(t*1.3)*1.2,cab:-2-ab*4,q:t,cara:{frente:fr,mira:-2.2*ss(.72,.76,p),ciclope:lerp(.05,1,ss(.60,.67,p))*gu,ceja:lerp(-1,2,ss(.64,.76,p))},bF:[lerp(42,58,ab),lerp(36,20,ab),'puno'],bB:[34,44,'puno']});
  oveja(26,t,-1);oveja(-6+Math.sin(t*.4)*2,t+3,1);
  figura({...OD,x,dir:1,e:.66,...(q<1?A:{pie:[15,7,0,-13,7,0],cad:93}),...(q>0&&q<1?{pie:A.pie.map((v,i)=>lerp(v,[15,7,0,-13,7,0][i],q)),cad:lerp(A.cad,93,q)}:{}),inc:lerp(5,-7,q),cab:lerp(0,18,mi),vuelo:lerp(10,2,q),q:t*(3-q*1.6),bF:[62,58,'puno'],enF:tea(t,-.25),bB:[-16,24,'puno'],cara:{...OD.cara,ceja:q}})},
 function nadie(t,p){cueva(-215,215);oveja(-168,t,1);hoguera(4,t,.72);const T=p*8.5,inc=ss(.6,2.2,T)*17+Math.sin(t*1.2)*1.2,sen=ss(.9,1.9,T)*(1-ss(4.4,5.4,T));
  figura({...CL,x:112,dir:-1,e:1.23,cad:90,pie:[22,7,0,-20,7,0],inc,cab:-inc*.4,ropa:'corta',tela:'#3b2a20',borde:OR,q:t*2,cara:{...CL.cara,ciclope:1-.9*(ss(2.95,3.05,T)-ss(3.08,3.2,T)),ceja:ss(1,2,T)*2.4,boca:Math.sin(t*13)*.9*(T>.1&&T<2.6)},bF:[lerp(16,62,sen),lerp(30,24,sen),'abierta'],bB:[-26,42,'puno'],enB:G=>forma([[-3,-64],[3.4,-64],[7,30],[4,44],[-5,44],[-6,30]].map(p=>ad(G,p)),'#8e4a28',{st:BA,w:1.6})});
  const re=ss(5.4,6.6,T);figura({...OD,x:-84,dir:1,e:.64,cad:94,pie:[13,7,0,-12,7,0],inc:-lerp(9,3,re),cab:lerp(20,10,re),vuelo:3+Math.sin(t*2)*2,q:t*1.6,cara:{...OD.cara,ceja:-1+re,boca:Math.sin(t*12)*.9*(T>7.2)},bF:[lerp(66,38,re),lerp(18,104,re),'abierta'],bB:[-14,30,'puno'],enB:G=>{forma([[-9,-26],[-13,-14],[-5,-3],[4,-3],[11,-15],[7,-27]].map(p=>ad(G,p)),'#8e4a28',{st:BA,w:1.4});raya([ad(G,[-3,-4]),ad(G,[0,2])],3,BA)}})},
 function estaca(t,p,T){cueva(-250,215);hoguera(-168,t,.8);const emb=ss(10.60,10.95,T),av=Math.min(1.6,Math.max(0,T-9))*70+emb*62,gr=ss(11.10,11.36,T);forma([[70,0],[84,40],[120,62],[170,96],[206,150],[230,150],[230,0]],'#5a2f1c',{st:BA,w:2});
  // la punta va al ojo de verdad: se abre al sentirla, un instante quieto con la estaca dentro, y entonces salta todo
  const g={...CL,x:84,y:14,dir:-1,e:1.2,cad:26,pie:[62,-6,.1,54,-6,.15],lar:6,inc:-26+gr*7+Math.sin(t*40)*gr*.8,cab:-10-gr*16,ropa:'corta',tela:'#3b2a20',borde:OR,q:1,cara:{...CL.cara,ciclope:lerp(.05,.95,ss(10.78,10.92,T)),boca:gr*-4.4,ceja:gr*3},bF:[lerp(24,58,gr),lerp(40,52,gr),'abierta'],bB:[lerp(-20,-138,gr),lerp(30,-34,gr),'abierta']};figura(g);
  const E=ojo_(g),P0=[-268+av,84],d=[E[0]-P0[0],E[1]-P0[1]],L=Math.hypot(...d),u=[d[0]/L,d[1]/L],lar=lerp(208,L+5,emb),n=[-u[1],u[0]],pt=(s,h)=>[P0[0]+u[0]*s+n[0]*h,P0[1]+u[1]*s+n[1]*h];
  const palo=()=>{forma([pt(-14,-4.4),pt(lar-26,-4.8),pt(lar,0),pt(lar-26,4.8),pt(-14,4.4)],'#8e4a28',{recto:1,st:BA,w:1.6});forma([pt(lar-26,-4.2),pt(lar,0),pt(lar-26,4.2)],gr>0?RO:OR,{recto:1,w:1});for(const x of[10,46,84,122])raya([pt(x,1.4),pt(x+22,.2)],.6)};
  // los tres la llevan en vilo, con las dos manos en el palo
  const hom=(s,k)=>{const p=paso(av*1.5+k*21,38,9),o={x:pt(s,0)[0]-16,dir:1,e:.64,...(T<10.55?p:{pie:[30,7,0,-28,8,-.2],cad:84}),inc:12+emb*12,cab:-14,ropa:'corta',tela:k?BA:BL,capa:k?0:RO,vuelo:16,q:t*7+k,cara:k?{barba:k%2,ceja:2,boca:-1}:{barba:1,riz:1,gorro:OR,ceja:2.4}};o.bB=alcanza(o,pt(s-8,-1.5),{tras:1,s:-1});o.bF=alcanza(o,pt(s+13,-1.5),{s:-1});return o},H3=[hom(4,1),hom(50,2),hom(97,0)];
  for(const o of H3)figura({...o,sinF:1});palo();for(const o of H3)figura({...o,solo:1});
  if(gr>0){grietas(E[0],E[1],gr*1.3,ss(11.2,12.1,T)*1.3);for(let i=0;i<16;i++){const a=i/16*6.283+.2,r0=16,r1=16+gr*(26+((i*7)%5)*6);raya([ad(E,[Math.cos(a)*r0,Math.sin(a)*r0]),ad(E,[Math.cos(a)*r1,Math.sin(a)*r1])],2.4,i%2?RO:OR)}}},
 function grita(t,p){cielo([[60,206,6],[122,224,4],[214,214,5],[268,186,4.4],[20,232,4]],t);roca([[60,-4],[84,14],[150,20],[230,12],[300,22],[330,-4]],9);boca_(-250,-34,-1);const te=Math.sin(t*31)*1.1*(1-ss(.5,.7,p)),k=1-.55*ss(.55,.9,p);
  figura({...CL,x:-104,dir:1,e:1.2,cad:88,pie:[30,7,0,-22,7,0],inc:-13*k+te,cab:-20*k,ropa:'corta',tela:'#3b2a20',borde:OR,q:t*3,cara:{...CL.cara,ciclope:.05,quema:1,ceja:3,boca:-4.4*k*(.75+.25*Math.sin(t*17))},bB:[-32,-26,'abierta'],bF:[lerp(118,44,ss(.55,.85,p)),lerp(94,60,ss(.55,.85,p))+te*3,'abierta']});
  if(p<.56)for(let i=0;i<6;i++){const a=-.55+i*.2,r=30+8*Math.sin(t*14+i*2);raya([[-62+Math.cos(a)*r,176+Math.sin(a)*r],[-62+Math.cos(a)*(r+15+i%2*9),176+Math.sin(a)*(r+15+i%2*9)]],2.3,i%2?RO:OR)}
  // los vecinos: escuchan, se encogen de hombros y se van
  [[112,.0,0],[196,.07,1]].forEach(([x0,r,i])=>{const g=ss(.56+r,.66+r,p),d=lerp(-1,1,g),an=Math.max(0,p-.64-r),x=x0+an*330,A=paso(x/1.0,40,8),e=an>0;figura({...CL,piel:i?'#b9592b':'#a9502a',x,y:13,dir:Math.abs(d)<.34?.34*Math.sign(d||1):d,e:1.02,...(e?A:{pie:[16,7,0,-15,7,0],cad:92}),inc:e?6:4+Math.sin(t*1.5+i)*1.5,cab:e?4:-6,ropa:'corta',tela:i?'#3b2a20':BA,borde:OR,q:t*2+i,bF:e?[-A.sw*18,20,'puno']:[lerp(66,40,g),lerp(118,60,g),'abierta'],bB:e?[A.sw*18,20,'puno']:[-14,30,'puno'],cara:{...CL.cara,ciclope:1,ceja:-1.6*(1-g)}})})},
 function carneros(t,p){cielo([[280,214,5],[330,190,4],[236,232,4]],t);boca_(-320,96,-1);const V=62,X=i=>-196-i*158+V*t,m=[0,1,2].map(i=>[X(i),Math.exp(-(((X(i)-38)/52)**2))]).reduce((a,b)=>b[1]>a[1]?b:a),to=m[1];
  // sentado en la puerta: la mano se queda en su sitio y los lomos le van pasando por debajo
  const K=[1.5,1.62,1.5],alto=x=>{let y=0;for(const i of[0,1,2]){const u=(x-X(i))/K[i];if(u>-30&&u<46)y=Math.max(y,K[i]*(itp(LOMO,u)+9.2))}return Math.max(y,76+Math.sin(t*3)*3)},g=asiento(118,-1,{inc:24+to*4+Math.sin(t*1.1),cab:-4+Math.sin(t*.8)*4,q:t,cara:{ciclope:.05,quema:1,ceja:1.5}}),mx=46+Math.sin(t*2.6)*7,nx=74-Math.sin(t*2.6+.6)*5;
  g.bF=alcanza(g,[mx,alto(mx)+3],{f:-12+Math.sin(t*5)*5,mano:'abierta',s:-1});g.bB=alcanza(g,[nx,alto(nx)+4],{tras:1,f:-6,mano:'abierta',s:-1});roca([[152,-4],[156,30],[138,52],[104,50],[92,30],[94,-4]],41);figura({...g,sinF:1});
  for(const i of[2,1,0])carnero(X(i),t+i*.3,K[i],{v:V,bajo:i===0?2:i===1?1:3});figura({...g,solo:1})},
 function ultimo(t,p){cielo([[250,214,5],[300,186,4],[210,232,4]],t);boca_(-330,40,-1);const a=ss(.08,.42,p),k=1.9,ca=Math.sin(t*1.5);
  const g={...CL,x:134,dir:-1,e:1.24,cad:56,hx:-4,pie:[36,7,0,-40,3,-.5],inc:lerp(20,33,a)+Math.sin(t*.9)*.8,cab:lerp(-4,-12,a),lar:22,ropa:'corta',tela:'#3b2a20',borde:OR,q:t,cara:{...CL.cara,ciclope:.05,quema:1,ceja:-2.6,boca:Math.sin(t*9)*.7}};
  g.bF=alcanza(g,[lerp(48,26,a)+ca*6,lerp(122,107,a)-Math.abs(ca)*1.5],{f:-10-ca*6,mano:'abierta',s:-1});g.bB=alcanza(g,[66,lerp(70,80,a)],{tras:1,f:30,mano:'abierta',s:-1});figura({...g,sinF:1});
  carnero(-20,t,k,{bajo:1,mira:lerp(-4,8,a)+Math.sin(t*1.1)*1.2});figura({...g,solo:1})},
 function oye(t,p){cielo([[-320,214,6],[-210,226,4.4],[-90,206,4],[40,230,5],[232,212,4],[290,180,5]],t);mar_(150,420,34,t);roca([[-420,-4],[-400,10],[-250,14],[-60,17],[30,24],[110,26],[170,14],[196,-4]],5);
  const g=ss(.40,.50,p),d=lerp(1,-1,g),y=22,k=ss(.42,.6,p);c.save();c.translate(0,y);sentado(66,Math.abs(d)<.34?.34*Math.sign(d||1):d,{inc:lerp(16,4,g)+Math.sin(t*1.1)*.8,cab:lerp(-12,10,g),q:t,cara:{ciclope:.05,quema:1,ceja:g*1.5},bF:[lerp(44,56,g),40,'puno'],bB:[36,46,'puno']});c.restore();
  // alguien anda lejos: de cada pisada sale un aro, y llega a la oreja
  const Vx=36,x0=-176,x=x0+Math.min(t,2.3)*Vx,A=paso((x-x0)/.56,40,9),q=t>2.3,zp=40*.56;for(let i=0;i<8;i++){const xp=x0+i*zp+8,h=t-i*zp/Vx;if(xp>x+10||h<0||h>1.9)continue;const f=h/1.9;c.globalAlpha=1-f*f;c.beginPath();c.arc(xp,16,5+f*205,.02,Math.PI*.36);c.strokeStyle=OR;c.lineWidth=3.2-1.8*f;c.stroke()}c.globalAlpha=1;
  figura({...OD,x,y:12,dir:1,e:.56,...(q?{pie:[17,7,0,-15,8,-.2],cad:88}:A),inc:q?-4:9,cab:q?12:-4,vuelo:q?2:7,q:t*3,bF:[q?70:30,q?60:40,'abierta'],bB:[-24,40,'puno'],cara:{...OD.cara,ceja:-1.5}})}];
// planos de cada escena: parte de la frase, x, y, ancho que se ve (en medidas de la figura)
const PLA=[[[0,-240,96,430],[.40,-116,104,430],[.52,40,124,340],[.60,86,150,176],[.78,86,152,156],[.90,40,104,430],[1,30,100,450]],[[0,40,112,600],[.30,18,122,500],[.54,-26,112,440],[.78,-58,94,320],[1,-68,88,250]],[[0,-112,104,560],[.40,-10,110,470],[.52,62,118,330],[.66,66,118,320],[1,30,120,370]],[[0,-104,122,330],[.40,-84,124,350],[.60,70,116,520],[1,128,110,500]],[[0,-96,82,430],[.45,0,92,420],[1,56,92,310]],[[0,58,104,430],[.48,44,106,300],[.80,2,58,250],[1,-6,50,215]],[[0,-46,104,460],[.60,-30,106,430],[1,10,116,360]]];

// ================= el lienzo =================
const lienzo=(w=1024,h=1024)=>{const l=document.createElement('canvas');l.width=w;l.height=h;return l};
function desconcha(){
 // desconchones y arañazos del barniz
 tex=lienzo();tex.width=tex.height=1024;let g=tex.getContext('2d'),r=rng(77);for(let i=0;i<150;i++){const x=r()*1024,y=r()*1024,s=1+r()*r()*r()*15;g.beginPath();for(let a=0;a<9;a++){const q=a/9*6.283,l=s*(.5+r()*.9);g.lineTo(x+Math.cos(q)*l*1.3,y+Math.sin(q)*l)}g.closePath();g.fillStyle=`rgba(${120+r()*50|0},${58+r()*20|0},${30},${.35+r()*.4})`;g.fill()}
 for(let i=0;i<46;i++){const x=r()*1024,y=r()*1024,a=r()*6.28,l=20+r()*110;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+r()*8,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.strokeStyle='rgba(150,85,50,.22)';g.lineWidth=.7;g.stroke()}
}
const PASO_=660;   // de una escena a la siguiente, en la vuelta de la vasija
/** pinta el trozo [x,y,ancho,alto] del friso; e = escena, t = segundos de su frase, p = parte de la frase */
export function pinta(g,L,A,[X,Y,w,h],e,t,p){c=g;tex??=desconcha()||tex;const s=L/w;g.setTransform(1,0,0,1,0,0);g.fillStyle=NG;g.fillRect(0,0,L,A);g.setTransform(s,0,0,-s,L/2-X*s,A/2+Y*s);const a=X-w/2-20,b=X+w/2+20;
 for(let i=0;i<ESC.length;i++){const x=i*PASO_;if(x+430<a||x-430>b)continue;const q=i===e?p:i<e?1:0,d=i===e?t:i<e?t+9:t*.0;g.save();g.beginPath();g.rect(x-PASO_/2-(i?0:300),-60,PASO_+(i&&i<ESC.length-1?0:300),310);g.clip();g.translate(x,0);ESC[i](d,q,i===2?8.56+q*4.6:0);g.restore()}
 g.fillStyle=NG;g.fillRect(a,238,b-a,140);g.fillRect(a,-150,b-a,149);cenefas(a,b);g.save();g.scale(1,-1);const T=300;for(let x=Math.floor(a/T)*T;x<b;x+=T){g.drawImage(tex,x,-335,T,T);g.drawImage(tex,x,-35,T,T)}g.restore()}
// ================= el barro =================
const R=260,U=.01,Y0=128;   // panza de 260 medidas de radio; una medida, un centímetro
/** perfil del torno: y del friso → radio y altura */
const perfil=y=>{const f=(y-Y0)/300;if(f>-1.02&&f<.86)return[R-300*(1-Math.cos(f)),300*Math.sin(f)];
 if(f>=.86){const a=[R-300*(1-Math.cos(.86)),300*Math.sin(.86)],u=(f-.86)/.5;return u<1?[lerp(a[0],104,ss(0,1,u)*.6+u*.4),a[1]+u*52]:[104-9*Math.sin(Math.min(1,u-1)*Math.PI)+Math.pow(Math.max(0,u-1.9),1.5)*74-Math.max(0,u-2.62)*90,a[1]+52+(u-1)*66]}
 const a=[R-300*(1-Math.cos(1.02)),-300*Math.sin(1.02)],u=(-1.02-f)/.5;return u<1?[lerp(a[0],54,ss(0,1,u)*.5+u*.5),a[1]-u*40]:[54+Math.min(60,(u-1)*90),a[1]-40-(u-1)*46]};
export function vasija(M){const L=1024,A=640,li=lienzo(L,A),g=li.getContext('2d',{alpha:false}),tC=new T.CanvasTexture(li);tC.colorSpace=T.NoColorSpace;tC.generateMipmaps=false;tC.minFilter=tC.magFilter=T.LinearFilter;tC.anisotropy=4;
 const nx=72,ny=92,P=[],Q=[],I=[];for(let j=0;j<=ny;j++){const y=lerp(-440,812,j/ny),[r,h]=perfil(y);for(let i=0;i<=nx;i++){const a=(i/nx-.5)*Math.PI*1.16;P.push(Math.sin(a)*r*U,h*U,Math.cos(a)*r*U);Q.push(a*R,y)}}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('uv',new T.Float32BufferAttribute(Q,2));G.setIndex(I);G.computeVertexNormals();
 // las asas, de barniz negro: con ellas, el cuello y el pie se sabe que es una vasija
 const asa=[-1,1].map(d=>{const q=new T.TubeGeometry(new T.CatmullRomCurve3([[2.02,1.62],[2.62,2.05],[2.72,2.75],[2.05,3.30],[.92,3.36]].map(([a,b])=>new T.Vector3(d*a,b,-.05))),22,.15,9),k=q.attributes.uv;for(let i=0;i<k.count;i++)k.setXY(i,9e3,500);return q});
 const u={tC:{value:tC},ve:{value:new T.Vector4(0,0,1,1)},X0:{value:0},lu:{value:1},fu:{value:new T.Vector3(0,-2.6,5)},pie:{value:.16},cor:{value:1},gol:{value:0},t:{value:0},tL:M.W?.tL||{value:tC}};
 const barro=new T.Mesh(G,new T.ShaderMaterial({uniforms:u,vertexShader:'varying vec3 P,N;varying vec2 q;void main(){P=(modelMatrix*vec4(position,1.)).xyz;N=normal;q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 P,N;varying vec2 q;uniform sampler2D tC,tL;uniform vec4 ve;uniform float X0,lu,gol,t;uniform vec3 fu;
float h1(float x){return fract(sin(x*91.7)*4375.5);}
void main(){vec2 p=vec2(q.x+X0,q.y),u=(p-ve.xy)/ve.zw;vec3 k=texture2D(tC,clamp(u,.002,.998)).rgb;float de=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);k=mix(vec3(.071,.055,.047),k,de);k=pow(k,vec3(2.2));
 {float w=1.-smoothstep(.30,.36,abs(fract(p.x/65.)-.5)),b=smoothstep(396.,398.,p.y)*(1.-smoothstep(470.,486.-60.*abs(fract(p.x/65.)-.5),p.y))*w;b=max(b,smoothstep(1.6,1.2,abs(p.y-388.)));b=max(b,smoothstep(2.4,2.,abs(p.y-500.)));b=max(b,smoothstep(7.,6.4,abs(p.y-742.)));k=mix(k,vec3(.69,.165,.042),b*step(p.x-X0,2e3));}
 float bar=1.-smoothstep(.02,.14,max(k.r,max(k.g,k.b)));
 // las rayas del torno y las manos del alfarero
 vec3 n=normalize(N);float y=p.y;float on=sin(y*.62+.6*sin(p.x*.021))*.0045+sin(y*1.9+1.7*sin(p.x*.013))*.0025;vec2 g2=(texture2D(tL,p*.0043).rg-.5)*.05;n=normalize(n+vec3(g2.x,on+g2.y,0.));
 vec3 V=normalize(cameraPosition-P),W=n,F=fu-P;float d=length(F);F/=d;
 float dif=max(0.,(dot(W,F)+.18)/1.18),at=1./(1.+.050*d*d);vec3 H=normalize(F+V);float nh=max(0.,dot(W,H));
 vec3 c=k*(vec3(.030,.036,.055)+vec3(1.,.66,.36)*dif*at*8.4*lu);
 // el barniz negro brilla; el barro, apenas
 c+=vec3(1.,.40,.13)*lu*at*mix(.05,1.,bar)*(pow(nh,60.)*.22+pow(nh,9.)*.10)*(.72+.56*texture2D(tL,p*.011+.3).r);float fr=pow(1.-max(0.,dot(W,V)),3.6);c+=fr*(vec3(.10,.16,.30)*.20*max(0.,W.y*.6+.5)+vec3(1.,.36,.10)*.26*lu*max(0.,.35-W.y));
 c+=gol*vec3(1.,.62,.36)*.35*k;c=max(c,0.);float mx=max(c.r,max(c.g,c.b))+1e-5;c=mix(c/(1.+c*.42),c*(1.-exp(-mx*.80))/mx,.60);gl_FragColor=vec4(pow(c,vec3(.4545)),1.);}`}));
 const asas=asa.map(q=>new T.Mesh(q,barro.material));
 // la oscuridad de alrededor, y las llamas y chispas que pasan por delante, desenfocadas
 const fondo=new T.Mesh(new T.SphereGeometry(30,20,14),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 P;void main(){P=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 P;uniform float lu;void main(){float a=pow(max(0.,.5-.8*P.y),2.2);gl_FragColor=vec4(pow(vec3(.0022,.0024,.0036)+vec3(.050,.014,.004)*a*lu,vec3(.4545)),1.);}'}));
 const suma={transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending},fue=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({...suma,uniforms:u,vertexShader:'varying vec2 u;uniform float pie;void main(){u=uv;gl_Position=vec4(position.x*2.,uv.y*1.05-1.02+pie*1.1,0.,1.);}',
  fragmentShader:`varying vec2 u;uniform sampler2D tL;uniform float t,lu,cor;void main(){float x=u.x*1.15;float a=texture2D(tL,vec2(x*.34+.05*sin(t*.7),u.y*.20-t*.34)).r,b=texture2D(tL,vec2(x*.90-t*.05,u.y*.42-t*.62)).r;float h=.20+.34*pow(abs(sin(x*4.1+.8*sin(t*.55)+a*2.)),1.5);float k=smoothstep(h,h*.05,u.y+(b-.5)*.30+(a-.5)*.22);k*=smoothstep(0.,.03,u.y+.02);k*=k;vec3 c=mix(vec3(.62,.035,.0),vec3(1.,.36,.045),k)*k*lu;c+=vec3(.30,.045,.004)*pow(max(0.,1.-u.y*2.6),2.)*lu*.55;c*=cor;c/=1.+max(0.,c.r-.55)*.9;c=min(c,vec3(1.,c.r*.40,c.r*.07));gl_FragColor=vec4(pow(c,vec3(.62))*.86,1.);}`}));
 const ch=new T.BufferGeometry(),ca=new Float32Array(54*3);{const r=rng(9);for(let i=0;i<ca.length;i++)ca[i]=r()}ch.setAttribute('position',new T.BufferAttribute(ca,3));const chi=new T.Points(ch,new T.ShaderMaterial({...suma,uniforms:u,vertexShader:'uniform float t;varying float a;void main(){vec3 z=position;float f=fract(t*(.10+.16*z.x)+z.y*5.);vec2 p=vec2(z.z*2.2-1.1+sin(t*1.4+z.x*30.)*.05+f*.12*(z.y-.5),-1.05+f*1.9);a=(1.-f)*(.4+.6*z.x);gl_Position=vec4(p,0.,1.);gl_PointSize=2.+5.*z.y*z.y;}',fragmentShader:'varying float a;void main(){vec2 u=gl_PointCoord*2.-1.;float r=max(0.,1.-dot(u,u));gl_FragColor=vec4(vec3(1.,.50,.14)*a*r*r,1.);}'}));
 // al pie, una franja a oscuras: ahí va la letra, y nada la cruza
 const fr=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms:u,vertexShader:'varying float y;void main(){y=uv.y;gl_Position=vec4(position.x*2.,uv.y*.72-1.,0.,1.);}',fragmentShader:'varying float y;uniform float pie;void main(){float k=y*.36;gl_FragColor=vec4(.028,.010,.006,.95*(1.-smoothstep(pie*.70,pie*1.40,k)));}'}));fr.renderOrder=10;
 const o=new T.Group();fondo.renderOrder=-2;fue.renderOrder=8;chi.renderOrder=9;o.add(fondo,barro,...asas,fue,chi,fr);o.traverse(m=>{m.frustumCulled=false;m.layers.set(CAPA)});o.visible=false;if(M.HOGUERA)o.position.set(M.HOGUERA[0],M.alt(...M.HOGUERA)+1,M.HOGUERA[1]);M.e.add(o);   // junto al fuego: así la hierba no se reparte de nuevo al volver
 const planos=[];let ti=9,cuesta=0,nC=0,t=0;const v=new T.Vector3(),mi=new T.Vector3();
 /** el plano que toca: escena e, parte p; q = cuánto lleva ya girando hacia la siguiente (0 a 1) */
 const plano=(e,p,q=0)=>{const K=PLA[e];let i=1;while(i<K.length-1&&p>K[i][0])i++;const a=K[i-1],b=K[i],k=ss(0,1,(p-a[0])/(b[0]-a[0])),m=[lerp(a[1],b[1],k)+e*PASO_,lerp(a[2],b[2],k),Math.exp(lerp(Math.log(a[3]),Math.log(b[3]),k))];if(q>0&&PLA[e+1]){const n=PLA[e+1][0],s=ss(0,1,q);m[0]=lerp(m[0],n[1]+(e+1)*PASO_,s);m[1]=lerp(m[1],n[2],s);m[2]=Math.exp(lerp(Math.log(m[2]),Math.log(n[3]),s))+Math.sin(Math.PI*s)*110}return m};
 return{o,get coste(){return nC?cuesta/nC:0},
  /** un cuadro: pone la cámara delante del barro y repinta si toca. e = escena 0-6; ts = segundos de su frase; p = parte; lejos = 1, la vasija entera; q = giro a la siguiente */
  pon(dt,cam,{e=0,ts=0,p=0,q=0,luz=1,lejos=0}={}){t+=dt;ti+=dt;const[X_,Y,an]=plano(e,p,q),tv=Math.tan(cam.fov*Math.PI/360),as=cam.aspect,ve=as<1;
   // lejos = 1: la vasija entera, de la boca al pie; 0: el plano de la escena. Todo va un poco alto, que abajo está la letra
   const D0=1.06*U*Math.max(an*9/16*(ve?1.04:1),an*(ve?.70:1)/as)/(2*tv),D1=Math.max(4.4/tv,3.0/(tv*as)-2.6),D=Math.exp(lerp(Math.log(D0),Math.log(D1),lejos)),pie=ve?.15:.17,[r,h0_]=perfil(Y),h=lerp(h0_,30,lejos)-pie*lerp(.62,.86,lejos)*D*tv/U,X=lerp(X_,e*PASO_+(e?-10:-150),lejos),tb=T_=>.80+.10*Math.sin(T_*7.3)+.07*Math.sin(T_*12.1+1)+.05*Math.sin(T_*19);u.pie.value=pie;u.cor.value=lerp(lerp(.32,.8,ss(250,470,an)),2.1,lejos);
   // golpe de la estaca: el barro tiembla
   const go=e===2?ts-p0(ts,p)*.52:9,gk=e===2&&p>.52&&p<.68?(1-(p-.52)/.16):0,sx=gk*Math.sin(t*95)*.035,sy=gk*Math.cos(t*80)*.022;u.gol.value=gk*gk;
   const bal=Math.sin(t*.31)*.05;v.set(Math.sin(bal)*D*.6+sx,h*U+D*(.05+.02*Math.sin(t*.23))+sy,r*U+D);mi.set(sx*.5,h*U,r*U);cam.position.copy(v).add(o.position);cam.up.set(0,1,0);cam.lookAt(mi.add(o.position));
   u.X0.value=X;u.t.value=t;u.lu.value=luz*tb(t)*(1+.35*lejos);u.fu.value.set(.5*Math.sin(t*.9)-.35,h*U-Math.min(1.5,D*.42)-.5*lejos,r*U+Math.min(2.1,.45+D*.36)+.9*lejos);u.fu.value.add(o.position);
   if(ti>.0455){ti=ti>.2?0:ti%.0455;const Dc=(r*U+D),av=Math.atan(tv*as),s=Dc*Math.sin(av)/(r*U),te=s<1?Math.asin(s)-av:Math.acos(r*U/Dc),w0=2*te*R*1.10+16,h0=2*D*tv/U*1.16+14,w=Math.min(920,Math.max(w0,h0*L/A)),al=w*A/L,t0=performance.now(),Yc=lerp(Y,Y0,lejos)-pie*.6*D*tv/U*(1-lejos);pinta(g,L,A,[X,Yc,w,al],e,ts,p);tC.needsUpdate=true;u.ve.value.set(X-w/2,Yc-al/2,w,al);cuesta+=performance.now()-t0;nC++}},
  ve(si){o.visible=si;ti=9},tira(){o.removeFromParent();o.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});tC.dispose()}}}
const p0=(ts,p)=>p>0?ts/p:0;
/** la vasija vive en su propia capa: mientras se cuenta, la cámara solo la ve a ella y la isla descansa */
export const CAPA=7,ESCENAS=ESC.length;
