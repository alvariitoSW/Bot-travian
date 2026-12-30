// Palamedes, las piedras y los remos. Tres paños de la misma vasija. TP = cuándo empieza cada cosa (se ajusta a la voz).
const TP={p2:6.9,p3:12.2,fin:25.5};
const LET=['Α','Β','Γ','Δ','Ε','Ζ','Θ','Λ','Π','Σ'];
const texto=(s,x,y,h,col,k=1,ro=0)=>{c.save();c.translate(x,y);c.rotate(ro);c.scale(1,-1);c.font=`${h}px G`;c.textBaseline='middle';c.fillStyle=col;let u=0;const n=k*s.length;[...s].forEach((q,i)=>{c.globalAlpha=cl(n-i);c.fillText(q,u,0);u+=c.measureText(q).width+h*.16});c.restore()};
const ancho=(s,h)=>{c.save();c.font=`${h}px G`;let u=0;for(const q of s)u+=c.measureText(q).width+h*.16;c.restore();return u};
function remo(x,y,a,o={}){const L=o.L||190,k=o.k??0;c.save();c.translate(x,y);c.rotate(a);forma([[-L*.62,-2.4],[L*.02,-3],[L*.02,3],[-L*.62,2.4]],'#8e4a28',{recto:1,st:BA,w:1.5});forma([[-L*.66,-4.5],[-L*.60,-4.5],[-L*.60,4.5],[-L*.66,4.5]],BA,{recto:1,w:1});forma([[0,-3.4],[12,-11],[L*.36,-11.5],[L*.385,-7],[L*.385,7],[L*.36,11.5],[12,11],[0,3.4]],o.col||BA,{st:LN,w:1.6});if(o.txt){const h=7.8;texto(o.txt,12,-.4,h,LN,k)}c.restore()}
function mar_(a,b,y,t,k=1){for(let j=3;j>=0;j--){const P=[[a,-6]],yy=y-j*0+j*9*k;const n=Math.ceil((b-a)/9);for(let i=0;i<=n;i++){const x=a+i*9,f=x*.045+j*1.9-t*(1.1+.18*j),s=Math.sin(f);const e=ss(a,a+90,x);P.push([x+Math.cos(f)*4*e,(yy+(s>0?s**1.5:s*.5)*7*k)*e-6*(1-e)])}P.push([b,-6]);forma(P,['#1c1512','#4a2618','#7c3d22','#a85a30'][3-j]||BA,{st:BA,w:1.7})}
 for(let i=0;i<(b-a)/62;i++){const x=a+i*62+((t*7)%62),yy=(y+4+3*Math.sin(t+i*2));if(x<a+80)continue;c.beginPath();for(let q=0;q<15;q++){const an=q*.44,r=8-q*.52;q?c.lineTo(x+Math.cos(an)*r,yy+Math.sin(an)*r):c.moveTo(x+r,yy)}c.strokeStyle=BL;c.lineWidth=1.3;c.lineCap='round';c.stroke()}}
const luna_=(x,y,r,k=1)=>{c.save();c.globalAlpha=k;c.beginPath();c.arc(x,y,r,.75,5.55);c.quadraticCurveTo(x-r*.35,y,x+r*Math.cos(.75),y+r*Math.sin(.75));c.fillStyle=BL;c.fill();c.restore()};
const PQ={barba:1,riz:1};
function tienda(x,w,h){forma([[x-w,0],[x,h],[x+w,0]],'#5a2f1c',{recto:1,st:BA,w:2.2});for(let i=-4;i<5;i++)raya([[x,h-3],[x+i*w*.10,h*.5],[x+i*w*.21,2]],1,BA);forma([[x-w*.24,0],[x,h*.62],[x+w*.24,0]],NG,{recto:1,st:BA,w:1.4})}
const QX=900,RX=1900;
function paño1(t){tienda(-205,64,150);tienda(235,70,160);
 // los que aprenden las letras
 const M=[[-20,1,BA],[-62,.97,BL],[-104,1.0,'#8e4a28']];M.forEach(([x,e,te],i)=>figura({x,e,dir:1,cad:92,pie:[12,7,0,-12,7,0],inc:3+Math.sin(t+i)*1,cab:6,ropa:'corta',tela:te,borde:OR,q:t+i,cara:{barba:i%2,riz:i==1?1:0,boca:.6*Math.sin(t*3+i*2)},bF:[lerp(26,62,ss(1.6+i*.5,2.6+i*.5,t)),70,'puno'],bB:[-14,24,'puno']}));
 // Palamedes, que las escribe en el aire
 const s=ss(.4,1.8,t);figura({x:92,dir:-1,cad:94,pie:[14,7,0,-13,7,0],inc:2,cab:-4,ropa:'larga',tela:BL,capa:RO,vuelo:3+Math.sin(t*2)*2,borde:OR,q:t,cara:{...PQ,gorro:null,corona:1,boca:Math.sin(t*6)*.6},bF:[lerp(40,112,s),lerp(30,14,s),'abierta'],bB:[-16,34,'puno']});
 LET.forEach((l,i)=>{const k=ss(.9+i*.32,1.7+i*.32,t),x=70-i*21.5,y=211+7*Math.sin(i*.9+t*.8);if(k>0){c.globalAlpha=k;texto(l,x,y+(1-k)*-26,19,i%3?BL:OR);c.globalAlpha=1}});
 // el amigo que mira, y entierra el oro
 const b=ss(4.2,5.8,t);figura({x:168,dir:b>.5?1:-1,cad:lerp(92,66,b),pie:[16,7,0,-15,7,0],inc:lerp(6,34,b),cab:lerp(4,14,b),ropa:'corta',tela:'#5b2018',borde:OR,q:t,cara:{barba:1,riz:1,gorro:OR,ceja:2.6},bF:[lerp(20,46,b),lerp(40,24,b),'puno'],bB:[lerp(-10,36,b),lerp(30,28,b),'puno']});
 if(b>.2){c.globalAlpha=ss(.3,.8,b);for(let i=0;i<9;i++){c.beginPath();c.arc(208+((i*7)%22),4+((i*5)%9),3.1,0,7);c.fillStyle=OR;c.fill();c.strokeStyle=LN;c.lineWidth=1;c.stroke()}c.globalAlpha=1}}
function paño2(t){// t desde que empieza el paño: levantan las piedras; quedan en el aire
 c.save();c.translate(QX,0);const al=ss(.5,2.2,t),ti=ss(2.75,3.1,t),u=Math.max(0,t-2.85),fr=u<.42?u:.42+(u-.42)*.05;
 const F=[[-205,1],[-158,1],[-112,1],[112,-1],[158,-1],[205,-1]];
 const ca=ss(3.0,4.6,t);figura({x:0,dir:-1,cad:lerp(94,44,ca),pie:[lerp(13,30,ca),7,0,lerp(-12,-34,ca),7,lerp(0,-.7,ca)],inc:lerp(0,26,ca),cab:lerp(-6,28,ca),ropa:'larga',tela:BL,capa:RO,borde:OR,q:t,cara:{...PQ,corona:1,ceja:-1.4},bF:[lerp(24,118,ss(1.6,2.8,t)),lerp(60,78,al),'abierta'],bB:[lerp(-20,110,ss(1.9,3,t)),lerp(40,86,al),'abierta']});
 F.forEach(([x,d],i)=>{const r=al*(i%2?1:.92),G0=[x+d*(-14),150],br=lerp(lerp(40,158,r),66,ti);figura({x,dir:d,cad:92,pie:[lerp(14,26,ti),7,0,-16,7,-.15],inc:lerp(-8*al,16,ti),cab:4,ropa:i%3==1?'coraza':'corta',tela:[BA,'#8e4a28',BL][i%3],bota:RO,q:t+i,cara:{barba:(i+1)%3?1:2,ceja:2.6,riz:i%2,casco:i%3==1?OR:null},bF:[br,lerp(22,14,al),'puno'],bB:[lerp(-10,60,ti*.4),34,'puno'],enF:ti<.35?G=>piedra_(G[0]+4,G[1]+3,7.5,i):null});
  if(ti>=.35){const k=cl(fr/.95+i*.02),a=[x+d*30,150],b=[d*-16,118+((i*13)%30)];piedra_(lerp(a[0],b[0],k),lerp(a[1],b[1],k)+Math.sin(k*3.14)*20,7.5,i,t*.3+i)}});
 c.restore()}
function piedra_(x,y,r,i,g=0){c.save();c.translate(x,y);c.rotate(g+i);const P=[];for(let k=0;k<8;k++){const a=k/8*6.283,q=r*(.82+.26*Math.sin(k*2.3+i*1.7));P.push([Math.cos(a)*q,Math.sin(a)*q*.85])}forma(P,BL,{st:LN,w:1.8});raya([[-r*.4,r*.1],[0,-r*.2],[r*.4,r*.15]],.8);c.restore()}
function paño3(t){c.save();c.translate(RX,0);const graba=ss(.8,5.2,t),em=ss(6.0,7.6,t),ido=Math.max(0,t-7.0);luna_(96,150,17,ss(0,1.5,t));
 for(let i=0;i<13;i++){const x=-230+i*41,y=150+((i*37)%66);c.globalAlpha=.4+.4*Math.sin(t*1.7+i*2);c.beginPath();c.arc(x,y,1.3,0,7);c.fillStyle=BL;c.fill();c.globalAlpha=1}
 mar_(-20,640,14,t);// remos que ya se fueron
 [[150,0,.06],[232,1,-.05],[318,2,.03]].forEach(([x,i,a])=>remo(x+ido*5,30+3*Math.sin(t*1.1+i*2),a+.05*Math.sin(t*.9+i),{L:120,txt:'ΠΑΛΑΜΗΔΗΣ',k:0,col:'#a85a30'}));
 forma([[-330,-8],[-330,20],[-150,19],[-60,15],[-12,3],[6,-8]],'#5a2f1c',{st:BA,w:2});
 // el remo que graba: sobre las rodillas y, luego, al agua
 const ox=lerp(-62,24,em)+ido*ido*1.6+ido*9*em,oy=lerp(47,27,em)+3*Math.sin(t*1.2)*em,oa=lerp(.04,.10,em)+.05*Math.sin(t)*em;
 const lar=ancho('ΠΑΛΑΜΗΔΗΣ',7.8),px=ox+12+lar*graba,q=Math.sin(t*15)*1.6*(graba<1?1:0);
 const B0=()=>figura({x:-88,y:14,dir:1,cad:lerp(40,52,em),hx:0,pie:[40,5,0,-28,5,-1.1],lar:-6,inc:lerp(20,40,em),cab:lerp(24,8,em)-ss(7.8,10,t)*22,ropa:'corta',tela:BL,capa:RO,vuelo:4+Math.sin(t*1.6)*3,borde:OR,q:t,cara:{barba:0,riz:1,melena:1,ceja:-1.8},bF:[lerp(33+graba*17+q,86,em)-ss(7.8,10,t)*46,lerp(40-graba*6,18,em),'puno'],bB:[lerp(26,76,em)-ss(7.8,10,t)*30,lerp(52,24,em),'puno'],enF:em<.3?G=>{forma([[-6,-1.5],[2,-1.5],[2,1.5],[-6,1.5]].map(p=>ad(G,rot(p,-.9))),OR,{recto:1,w:.8});forma([[2,-2],[15,-.6],[18,0],[15,1.5],[2,2]].map(p=>ad(G,rot(p,-.9))),BL,{recto:1,w:.9})}:null});
 B0();remo(ox,oy,oa,{L:200,txt:'ΠΑΛΑΜΗΔΗΣ',k:graba});
 mar_(-14,640,3,t+2,.42);c.restore();return[ox,oy]}
let RM=[0,0];
function cam3(t){const a=TP.p2,b=TP.p3,f=TP.fin,L=[[0,20,112,2.55],[a*.5,30,116,2.75],[a*.62,120,96,3.2],[a-.02,176,72,4.6],[a,QX,112,2.5],[a+2.6,QX,114,2.75],[b-.02,QX-4,112,4.3],[b,RX-60,96,3.0],[b+2.2,RX-34,64,5.2],[b+5.4,RX+6,58,5.4],[b+7.4,RX+20,64,3.7],[f,RX+150,52,3.5]];let i=1;while(i<L.length-1&&t>L[i][0])i++;const A=L[i-1],B=L[i],k=ss(0,1,(t-A[0])/(B[0]-A[0]));return[lerp(A[1],B[1],k),lerp(A[2],B[2],k),Math.exp(lerp(Math.log(A[3]),Math.log(B[3]),k))]}
function cuadroP(g,W,H,t){let[X,Y,s]=cam3(t);s*=H/680;c=g;g.setTransform(1,0,0,1,0,0);g.fillStyle=NG;g.fillRect(0,0,W,H);g.setTransform(s,0,0,-s,W/2-X*s,H/2+Y*s);const a=X-W/2/s-20,b=X+W/2/s+20;
 if(t<TP.p2)paño1(t);else if(t<TP.p3)paño2(t-TP.p2);else paño3(t-TP.p3);
 g.fillStyle=NG;g.fillRect(a,238,b-a,140);g.fillRect(a,-150,b-a,149);cenefas(a,b);
 g.save();g.scale(1,-1);const T=300;for(let x=Math.floor(a/T)*T;x<b;x+=T){g.drawImage(tex,x,-335,T,T);g.drawImage(tex,x,-35,T,T)}g.restore();g.setTransform(1,0,0,1,0,0);
 const noche=t>=TP.p3?1:0,f=.80+.10*Math.sin(t*7.3)+.07*Math.sin(t*12.1+1)+.05*Math.sin(t*19);let l=g.createRadialGradient(W*.46,H*1.05,H*.1,W*.5,H*.62,W*.66);l.addColorStop(0,`rgba(255,196,120,${(noche?.10:.20)*f})`);l.addColorStop(.45,noche?'rgba(16,26,48,.16)':'rgba(60,20,8,.10)');l.addColorStop(1,`rgba(4,2,2,${.90-.12*f})`);g.fillStyle=l;g.fillRect(0,0,W,H);
 g.globalCompositeOperation='screen';l=g.createLinearGradient(W*.20,0,W*.42,0);l.addColorStop(0,'rgba(255,200,150,0)');l.addColorStop(.5,`rgba(255,205,160,${.10*f})`);l.addColorStop(1,'rgba(255,200,150,0)');g.fillStyle=l;g.fillRect(0,0,W,H);g.globalCompositeOperation='overlay';g.fillStyle=g.createPattern(capa,'repeat');g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
 const r=(c0,d)=>1-Math.min(1,Math.abs(t-c0)/d);const ne=Math.max(1-ss(0,.6,t),r(TP.p2,.22),ss(TP.p3-1.1,TP.p3-.1,t)*(t<TP.p3?1:0),t>=TP.p3?1-ss(TP.p3,TP.p3+.8,t):0);if(ne>0){g.fillStyle=`rgba(0,0,0,${ne})`;g.fillRect(0,0,W,H)}}
