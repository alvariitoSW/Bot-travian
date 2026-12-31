// Figuras de vasija griega (figuras rojas), dibujadas de cero con un esqueleto sencillo.
const NG='#120e0c', BA='#d9713a', RO='#8e2a20', BL='#f0e2c6', OR='#e8b04a', LN='#1a100b';
const V=(x,y)=>[x,y], ad=(a,b)=>[a[0]+b[0],a[1]+b[1]], lerp=(a,b,t)=>a+(b-a)*t, lp=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
const cl=(t,a=0,b=1)=>Math.max(a,Math.min(b,t)), ss=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)}, rad=d=>d*Math.PI/180;
const rot=(p,a)=>{const c=Math.cos(a),s=Math.sin(a);return[p[0]*c-p[1]*s,p[0]*s+p[1]*c]};
let c; // contexto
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
function brazo(S,a1,a2,mano,col,ma=0){const d=(a,l)=>[Math.sin(rad(a))*l,-Math.cos(rad(a))*l];const E=ad(S,d(a1,30)),W=ad(E,d(a1+a2,26));miembro(S,E,W,AF,AB,col);const a=rad(a1+a2-90+ma);
 const T=p=>ad(W,rot(p,a));
 if(mano=='abierta'){forma([[-1,2.8],[6,4.4],[8,3.4],[8,-2.4],[5,-3.4],[-1,-2.6]].map(T),col);for(const[y,k,l]of[[3,.10,9],[1.2,.03,10],[-.6,-.05,9.6],[-2,-.16,8]]){const p=T([7,y]),q=T([7+l*Math.cos(k),y+l*Math.sin(k)]);c.lineCap='round';c.beginPath();c.moveTo(...p);c.lineTo(...q);c.strokeStyle=LN;c.lineWidth=3.1;c.stroke();c.strokeStyle=col;c.lineWidth=2;c.stroke()}
  const p=T([2,3]),q=T([7,8.6]);c.beginPath();c.moveTo(...p);c.lineTo(...q);c.strokeStyle=LN;c.lineWidth=3.4;c.stroke();c.strokeStyle=col;c.lineWidth=2.3;c.stroke()}
 else{forma([[-1,2.8],[5,4.4],[9,2.6],[9,-2.6],[5,-4.4],[-1,-2.8]].map(T),col);for(const x of[4.5,6.6])raya([T([x,-3.4]),T([x+.5,1.2])],.55)}
 return{E,W,G:T([5,0])}}
function cabeza(N,a,o){const h=o.piel,T=p=>ad(N,rot([p[0]*(o.kh||1),p[1]*(o.kh||1)],a));
 const P=[[-7.5,-6],[-8,3],[-11.5,12],[-10,22],[-3,26.6],[4,26.4],[8.6,23]].map(T);
 c.beginPath();c.moveTo(...P[0]);for(let i=1;i<P.length-1;i++)c.quadraticCurveTo(...P[i],...lp(P[i],P[i+1],.5));c.lineTo(...T([9.6,21]));
 const R=p=>c.lineTo(...T(p)),Q=(p,q)=>c.quadraticCurveTo(...T(p),...T(q));
 Q([10.6,18],[11.2,16.6]);R([15.6,10.6]);Q([15.6,9.2],[12.6,9.2]);Q([12.4,8.2],[13.8,7.4]);Q([13.4,6.4],[12.2,6.3]);Q([13.4,5.6],[12.8,4.6]);Q([11.2,4],[11.6,2.6]);Q([12,-.6],[8,-.8]);Q([4,-.4],[2.5,.6]);Q([3.4,-4],[5,-8]);c.closePath();c.strokeStyle=LN;c.lineWidth=1.6;c.stroke();c.fillStyle=h;c.fill();
 // ojo, ceja, boca, oreja
 if(o.ciclope!==undefined){const k=o.ciclope;c.beginPath();c.moveTo(...T([1.6,17]));Q([6.4,17+8*k],[11.4,17.4]);Q([6.4,17-7*k],[1.6,17]);c.fillStyle=BL;c.fill();c.strokeStyle=LN;c.lineWidth=1.2;c.stroke();if(k>.15){c.beginPath();c.arc(...T([7.6,17.2]),2.3*k,0,7);c.fillStyle=RO;c.fill();c.beginPath();c.arc(...T([7.9,17.2]),1.2*k,0,7);c.fillStyle=LN;c.fill()}}
 else if(o.tuerto){raya([[5.6,14.6],[8.2,13.6],[10.6,14.4]].map(T),1);raya([[8.6,18.6],[7.8,14],[8.6,10]].map(T),.8,RO)}
 else{c.beginPath();c.moveTo(...T([5,14.4]));Q([8,17.4],[11,14.8]);Q([8.4,12.8],[5,14.4]);c.fillStyle=BL;c.fill();c.strokeStyle=LN;c.lineWidth=.9;c.stroke();c.beginPath();c.arc(...T([8.8,14.9]),1.25,0,7);c.fillStyle=LN;c.fill()}
 const ce=o.ceja||0;if(o.ciclope!==undefined)raya([[1,22],[6,24.4-ce],[11.4,21.6-ce]].map(T),1.7);else raya([[4.4,17.4+ce*.6],[7.6,19.2],[11,17.6-ce]].map(T),1.05);raya([[12.8,6.4],[9.8,6.2+(o.boca||0)]].map(T),.8);raya([[12.6,9.4],[11.8,10.4]].map(T),.6);
 // pelo
 const pel=o.pelo||NG,rz=o.riz;let L=[[8.8,21.4],[9.2,24.4],[4,28.6],[-4,28.8],[-11.6,24],[-13.4,14],[-10.8,5],[-8.6,o.melena?-4:1],[-4.6,o.melena?-2:3],[-3.4,8],[-1.6,11],[1.4,13],[1.8,18],[5,20.6]];
 c.beginPath();liso(L.map(T));c.strokeStyle=o.contorno||BA;c.lineWidth=2.1;c.stroke();c.fillStyle=pel;c.fill();
 if(rz){for(const[x,y]of[[8,25],[5,28],[1,29.6],[-4,29.4],[-8.6,27.4],[-12,23.4],[-13.8,18.6],[-13.8,13.4],[-12.2,8.4],[-10.4,3.6],[-8.6,-1.4],[8.8,21.6],[6,21]]){c.beginPath();c.arc(...T([x,y]),2.5,0,7);c.strokeStyle=o.contorno||BA;c.lineWidth=1.5;c.stroke()}
  for(const[x,y]of[[8,25],[5,28],[1,29.6],[-4,29.4],[-8.6,27.4],[-12,23.4],[-13.8,18.6],[-13.8,13.4],[-12.2,8.4],[-10.4,3.6],[-8.6,-1.4],[8.8,21.6],[6,21]]){c.beginPath();c.arc(...T([x,y]),2.4,0,7);c.fillStyle=pel;c.fill()}}
 for(let i=0;i<7;i++){const u=i/6;raya([[lerp(4,-8,u),26-u*3],[lerp(4,-9,u)*.9-.6,lerp(22,10,u)]].map(T),.5,'#7a3f22')}
 if(!o.casco){c.beginPath();c.ellipse(...T([-1.2,11.6]),2,3.1,a+.2,0,7);c.fillStyle=h;c.fill();c.strokeStyle=LN;c.lineWidth=.8;c.stroke();raya([[-1.8,13],[-.4,12.2],[-1.2,10.4]].map(T),.6)}
 if(o.barba){forma([[1.6,11],[3,7],[7,8.6],[10,9.6],[13.4,8.6],[12.6,7.2],[10,7.4],[9.4,5.4],[12,4.6],[13.2,1],[o.barba>1?12.5:11,o.barba>1?-7:-3.4],[5,-3],[.6,3]].map(T),pel,{st:o.contorno||BA,w:1.3});for(let i=0;i<5;i++)raya([[3+i*1.7,5-i*.3],[5+i*1.6,-1-(o.barba>1?i*.7:0)]].map(T),.45,'#7a3f22')}
 if(o.corona){for(let i=0;i<9;i++){const u=i/8,p=T([lerp(9.6,-11.6,u),21.6-u*4+Math.sin(u*3.1)*2.2]);c.save();c.translate(...p);c.rotate(a+2.6+(i%2?.5:-.35));c.beginPath();c.ellipse(0,0,3.4,1.25,0,0,7);c.fillStyle=OR;c.strokeStyle=LN;c.lineWidth=.6;c.fill();c.stroke();c.restore()}}
 if(o.diadema!==undefined&&o.diadema>0){c.globalAlpha=o.diadema;raya([[9.6,21.8],[0,23.4],[-12.6,17.4]].map(T),3.6);raya([[9.6,21.8],[0,23.4],[-12.6,17.4]].map(T),2.4,BL);raya([[-12.6,17.4],[-17,11],[-16,4]].map(T),1.8,BL);raya([[-12.6,17.4],[-19.5,13],[-20,7]].map(T),1.8,BL);c.globalAlpha=1}
 if(o.casco){forma([[9.8,17.6],[10.6,23],[5,30],[-4,31],[-12.4,26],[-14,15],[-12,5],[-7.6,4],[-6,12],[1,13.4],[2.6,6],[6,7],[5.6,17]].map(T),o.casco,{w:1.4});raya([[10,18.6],[0,19.6],[-13.4,16]].map(T),.8);
  forma([[9,28],[8,36],[-2,40],[-14,36],[-21,24],[-20,12],[-15.4,16],[-13,25],[-4,31.6],[4,31]].map(T),RO,{st:BA,w:1.6});for(let i=0;i<9;i++){const u=i/8;raya([[lerp(6,-15,u),lerp(31,19,u*u)],[lerp(8,-20,u),lerp(36,20,u*u)+Math.sin(u*3)*3]].map(T),.5)}}
 if(o.gorro){forma([[12.6,20],[12,23.4],[7,25],[6,30],[-5,31.4],[-10,26],[-15,23],[-16,19.6],[-8,20.4],[4,21.4]].map(T),o.gorro,{w:1.4});raya([[7,25],[-1,25.6],[-10,25]].map(T),.8)}
}
function estrella(p,r,n,col){for(let i=0;i<n;i++){const a=i/n*6.283,L=i%2?.62:1;forma([[p[0]+Math.cos(a)*r*L,p[1]+Math.sin(a)*r*L],[p[0]+Math.cos(a+.16)*r*.3,p[1]+Math.sin(a+.16)*r*.3],[p[0]+Math.cos(a-.16)*r*.3,p[1]+Math.sin(a-.16)*r*.3]],col,{recto:1,w:.5})}c.beginPath();c.arc(...p,r*.2,0,7);c.fillStyle=col;c.fill()}
// o: x,dir,e(escala) · pie: [xf,yf,af,xb,yb,ab] · cad(altura cadera) · inc(inclinación) · cab · bF,bB:[hombro,codo,mano,giro]
function figura(o){c.save();c.translate(o.x,o.y||0);c.scale((o.dir||1)*(o.e||1),o.e||1);if(o.giro){c.translate(0,o.py||0);c.rotate(o.giro);c.translate(0,-(o.py||0))}
 const pi=o.piel||BA,H=[o.hx||0,o.cad||95],le=rad(-(o.inc||0)),U=p=>ad(H,rot(p,le)),[xf,yf,af,xb,yb,ab]=o.pie||[10,7,0,-9,7,0],SF=U([9,45]),SB=U([-9,45]),HF=ad(H,[2,-1]),HB=ad(H,[-2,-1]);const vi=o.viento||0,q=o.q||0;
 const ropa=o.ropa,tc=o.tela||BA,bo=o.borde||RO;
 if(o.capa){const w=o.vuelo||0;const Pq=[U([10,50]),U([2,56]),U([-10,53]),U([-19-w*.35,34]),[H[0]-22-w*.9+Math.sin(q)*2,H[1]-8+w*.25],[H[0]-26-w*1.35+Math.sin(q+.7)*3,H[1]-38+w*.62],[H[0]-13-w*1.1+Math.sin(q+1)*3,H[1]-44+w*.55],[H[0]-2-w*.5,H[1]-38+w*.2],U([6,10])];forma(Pq,o.capa,{st:BA,w:1.5});for(let i=0;i<4;i++){const u=.18+i*.2;raya([lp(Pq[2],Pq[0],u*.5),lp(Pq[4],Pq[8],u),lp(Pq[5],Pq[7],u)],.8,NG)}}
 if(o.atras)o.atras(U,H);
 const bb=o.bB&&brazo(SB,...o.bB,pi);if(o.enB&&bb)o.enB(bb.G,bb.W);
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
 cabeza(U([.5,58]),le+rad(o.cab||0),{piel:pi,...o.cara});
 if(o.sangre>0){const p=U([6,30]);for(const[x,l]of[[0,34],[3,22],[-3,27]]){raya([ad(p,[x,0]),ad(p,[x+1,-l*o.sangre*.5]),ad(p,[x,-l*o.sangre])],2.2,RO)}c.beginPath();c.arc(...p,3.4,0,7);c.fillStyle=RO;c.fill()}
 const bf=o.bF&&brazo(SF,...o.bF,pi);
 if(o.manga&&bf){forma([ad(SF,[-7.4,5]),ad(SF,[6,5.6]),ad(lp(SF,bf.E,.5),[6,0]),ad(lp(SF,bf.E,.5),[-6,-1])],tc,{w:1.2})}
 if(o.fib){c.beginPath();c.arc(...U([10,49]),2.8,0,7);c.fillStyle=OR;c.fill();c.strokeStyle=LN;c.lineWidth=.8;c.stroke()}
 if(o.enF&&bf){o.enF(bf.G,bf.W);brazo(SF,...o.bF,pi);if(o.manga)forma([ad(SF,[-7.4,5]),ad(SF,[6,5.6]),ad(lp(SF,bf.E,.5),[6,0]),ad(lp(SF,bf.E,.5),[-6,-1])],tc,{w:1.2})}
 c.restore()}
// andar sin patinar: el pie apoyado se queda quieto en el suelo
function paso(d,zan=44,alz=11){const u=(d/(zan*2)%1+1)%1,f=u=>{u%=1;const ap=.58;if(u<ap){const k=u/ap;return[lerp(zan*.58,-zan*.58,k),7+(k>.8?(k-.8)*22:0),k>.8?-(k-.8)*2.2:0]}const k=(u-ap)/(1-ap);return[lerp(-zan*.58,zan*.58,k*k*(3-2*k)),7+Math.sin(k*Math.PI)*alz+(1-k)*4.4*(1-k),lerp(-.5,.28,k)]};const a=f(u),b=f(u+.5);return{pie:[...a,...b],cad:6+Math.sqrt(7700-(.58*zan)**2)+Math.cos(u*4*Math.PI)*1.6,sw:Math.sin(u*2*Math.PI),u}}
const lanza=(L=95,l2=62,inc=0)=>G=>{const d=[Math.sin(inc),Math.cos(inc)],a=ad(G,[d[0]*L,d[1]*L]),b=ad(G,[-d[0]*l2,-d[1]*l2]);c.beginPath();c.moveTo(...b);c.lineTo(...a);c.strokeStyle=LN;c.lineWidth=3.6;c.stroke();c.strokeStyle=BA;c.lineWidth=2.1;c.stroke();const n=[-d[1],d[0]];forma([[0,0],[3.4,6],[0,20],[-3.4,6]].map(p=>[a[0]-n[0]*p[0]+d[0]*p[1],a[1]-n[1]*p[0]+d[1]*p[1]]),OR,{recto:1,w:1})};
const escudo=(r=24)=>G=>{c.beginPath();c.arc(...G,r,0,7);c.fillStyle=NG;c.fill();c.strokeStyle=BA;c.lineWidth=2.6;c.stroke();c.beginPath();c.arc(...G,r-4,0,7);c.lineWidth=.9;c.stroke();estrella(G,r-6,16,OR)};
const punal=G=>{forma([[-7,-1.6],[2,-1.6],[2,1.6],[-7,1.6]].map(p=>ad(G,p)),OR,{recto:1,w:.9});forma([[2,-4],[4,-4],[4,4],[2,4]].map(p=>ad(G,p)),OR,{recto:1,w:.9});forma([[4,-2.6],[18,-2],[27,0],[18,2],[4,2.6]].map(p=>ad(G,p)),BL,{recto:1,w:1})};

function caballo(o){c.save();c.translate(o.x,o.y||0);c.scale(o.dir||1,1);const h=o.col||BL,g=o.cab||0;
 const pa=(P,t)=>{miembro(P[0],P[1],P[2],[[0,9],[.4,5.4],[.55,4.6],[1,3]],[[0,9],[.4,5],[.55,4.4],[1,3]],t);forma([[-4,3],[4,3],[8,-7],[-5,-7]].map(p=>ad(P[2],p)),NG,{recto:1,st:BA,w:1.2})};
 const m=o.pata||0;pa([[38,72],[46,42],[40-m,7]],'#cdbd9c');pa([[-44,76],[-52,44],[-42+m,7]],'#cdbd9c');
 raya([[-56,100],[-74,96],[-80,70],[-74+Math.sin(o.q||0)*5,34]],9,BA);raya([[-56,100],[-74,96],[-80,70],[-74+Math.sin(o.q||0)*5,34]],7,NG);
 pa([[42,74],[50+m*.4,42],[47+m,7]],h);
 const G=p=>{const q=rot([p[0]-40,p[1]-100],rad(g)*cl((p[1]-95)/40));return[q[0]+40,q[1]+100]};
 forma([[-60,96],[-48,109],[-24,108],[4,103],[24,109],[36,128],[48,150],[56,160],[60,167],[63,159],[72,154],[88,136],[91,128],[86,123],[78,127],[68,134],[62,130],[60,112],[56,92],[48,76],[30,70],[0,66],[-28,70],[-36,66],[-52,72],[-62,84]].map(G),h);
 miembro([-44,82],[-55,46],[-49-m*.5,7],[[0,16],[.3,8],[.5,5],[1,3]],[[0,15],[.3,7],[.5,5.4],[1,3]],h);forma([[-53,10],[-45,10],[-41,0],[-54,0]].map(p=>[p[0]-m*.5,p[1]]),NG,{recto:1,st:BA,w:1.2});
 const cr=[[24,110],[34,130],[46,153],[57,165]];for(let i=0;i<9;i++){const u=i/8*2.99,k=Math.floor(u),p=lp(cr[k],cr[k+1],u-k);forma([[0,0],[-9,-2],[-13,-12],[-3,-9]].map(q=>G(ad(p,q))),NG,{st:BA,w:1})}
 c.beginPath();c.arc(...G([70,147]),1.9,0,7);c.fillStyle=LN;c.fill();raya([[66,150],[71,150.6],[75,147]].map(G),.9);raya([[87,127],[82,130]].map(G),.9);raya([[62,157],[70,138],[80,128]].map(G),1.6,RO);raya([[82,138],[74,130]].map(G),1.6,RO);raya([[80,131],[64,112],[36,104]].map(G),1.4,RO);raya([[34,104],[42,90],[44,78]],.8);raya([[-30,100],[-30,84],[-38,74]],.8);c.restore()}
function columna(x,h=205){forma([[x-17,0],[x+17,0],[x+17,7],[x-17,7]],BA,{recto:1});forma([[x-11,7],[x+11,7],[x+9,h-20],[x-9,h-20]],BA,{recto:1});for(let i=-2;i<3;i++)raya([[x+i*4,9],[x+i*3.7,90],[x+i*3.4,h-22]],.8);forma([[x-19,h-6],[x+19,h-6],[x+19,h],[x-19,h]],BA,{recto:1});
 forma([[x-13,h-20],[x+13,h-20],[x+17,h-7],[x-17,h-7]],BA,{recto:1});for(const s of[-1,1]){c.beginPath();c.arc(x+s*15,h-15,7,0,7);c.fillStyle=BA;c.fill();c.strokeStyle=LN;c.lineWidth=1.3;c.stroke();c.beginPath();for(let a=0;a<9;a+=.3)c.lineTo(x+s*(15+Math.cos(a)*(6-a*.6)),h-15+Math.sin(a)*(6-a*.6));c.lineWidth=.9;c.stroke()}}
function parra(x,y,k){ // vid con zarcillo; k 0..1 crece
 c.save();c.translate(x,y);const T=[[0,0],[8,20],[-4,42],[10,66],[2,92],[18,112]];c.beginPath();liso(T,false);c.strokeStyle=BA;c.lineWidth=4;c.stroke();raya(T,1);
 const hoja=(x,y,a,s)=>{const P=[];for(let i=0;i<10;i++){const t=i/10*6.283,r=(i%2?6.5:14)*s*(i==0?1.2:1);P.push(ad([x,y],rot([Math.cos(t)*r,Math.sin(t)*r],a)))}forma(P,BA,{w:1});for(const k of[-.9,0,.9])raya([[x,y],ad([x,y],rot([9*s,0],a+k))],.7)};
 hoja(-12,36,2.6,1);hoja(20,58,.2,1.1);hoja(-9,82,2.4,1);hoja(28,112,.3,1);hoja(16,22,-.2,.8);
 for(const[px,py]of[[-16,58],[26,86]])for(let r=0;r<4;r++)for(let i=0;i<4-r;i++){c.beginPath();c.arc(px+(i-(3-r)/2)*5.4,py-r*4.8,2.9,0,7);c.fillStyle='#6a2438';c.fill();c.strokeStyle=BA;c.lineWidth=.8;c.stroke()}
 raya([[0,4],[-14,14],[-26,6],[-34,12],[-40,4]],3.4,BA);raya([[0,4],[-14,14],[-26,6],[-34,12],[-40,4]],1,LN);c.restore()}
