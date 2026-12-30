const DUR=37,W=1920,H=1080;let Q=1,K,cx2,off,oc,capa,tex,luz;
function rng(s){return()=>{s=(s*16807)%2147483647;return s/2147483647}}
const AL={riz:1,melena:1,pelo:'#b9772f',contorno:'#5a3214'},FI={barba:2,corona:1,tuerto:1};
const S2=-2300,S3=-700,S4=1200;
function prep(){off=document.createElement('canvas');off.width=2300;off.height=H;oc=off.getContext('2d');
 // desconchones y arañazos del barniz
 tex=document.createElement('canvas');tex.width=tex.height=1024;let g=tex.getContext('2d'),r=rng(77);for(let i=0;i<150;i++){const x=r()*1024,y=r()*1024,s=1+r()*r()*r()*15;g.beginPath();for(let a=0;a<9;a++){const q=a/9*6.283,l=s*(.5+r()*.9);g.lineTo(x+Math.cos(q)*l*1.3,y+Math.sin(q)*l)}g.closePath();g.fillStyle=`rgba(${120+r()*50|0},${58+r()*20|0},${30},${.35+r()*.4})`;g.fill()}
 for(let i=0;i<46;i++){const x=r()*1024,y=r()*1024,a=r()*6.28,l=20+r()*110;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l*.5+r()*8,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.strokeStyle='rgba(150,85,50,.22)';g.lineWidth=.7;g.stroke()}
 // grano de barro que se posa sobre todo
 const n=document.createElement('canvas');n.width=n.height=512;g=n.getContext('2d');const d=g.createImageData(512,512);for(let i=0;i<d.data.length;i+=4){const v=r();d.data[i]=d.data[i+1]=d.data[i+2]=v>.5?255:0;d.data[i+3]=Math.abs(v-.5)*34}g.putImageData(d,0,0);capa=n;
}
// grietas: nacen en la herida
const GR=(()=>{const r=rng(1234),L=[];const rama=(x,y,a,l,n,t0)=>{const P=[[x,y]];let t=t0;for(let i=0;i<n;i++){a+=(r()-.5)*1.15;x+=Math.cos(a)*l;y+=Math.sin(a)*l;P.push([x,y]);if(r()<.22&&n>4)rama(x,y,a+(r()<.5?-1:1)*(.6+r()*.6),l*.8,n-3-(r()*2|0),t0+(i+1)/14)}L.push({P,t0,n})};for(let i=0;i<6;i++)rama(0,0,i/6*6.283+r()*.6,30,11,0);return L})();
function grietas(x,y,k,s){c.save();c.translate(x,y);c.lineJoin='round';for(const[w,col,kk]of[[2.6,'#a85a30',k],[1.3,'#050302',k],[2,'#b02a1d',s]]){c.beginPath();for(const g of GR){const m=(kk-g.t0)*14;if(m<=0)continue;c.moveTo(...g.P[0]);for(let i=1;i<g.P.length;i++){if(m>=i)c.lineTo(...g.P[i]);else{c.lineTo(...lp(g.P[i-1],g.P[i],cl(m-i+1)));break}}}c.strokeStyle=col;c.lineWidth=w;c.stroke()}c.restore()}
function cenefas(a,b){c.lineCap='butt';const ln=(y,w)=>{c.fillStyle=BA;c.fillRect(a,y,b-a,w)};ln(-11,2.2);ln(-15,1);ln(-47,1.8);ln(236,1.8);ln(268,2.2);ln(-4,1.4);
 for(const y0 of[-43,240]){const s=24;c.beginPath();for(let x=Math.floor(a/s)*s;x<b;x+=s){const m=P=>P.forEach((p,i)=>i?c.lineTo(x+p[0]*24,y0+p[1]*24):c.moveTo(x+p[0]*24,y0+p[1]*24));m([[0,0],[0,1],[.82,1],[.82,.25],[.4,.25],[.4,.62],[.58,.62]].map(p=>[p[0]+.06,p[1]]));m([[.06,0],[1.06,0]])}c.strokeStyle=BA;c.lineWidth=2.7;c.lineJoin='miter';c.stroke()}
 let i=Math.floor(a/13);for(let x=i*13;x<b;x+=13,i++){c.beginPath();c.moveTo(x-5,330);c.lineTo(x-5,284);c.quadraticCurveTo(x,266,x+5,284);c.lineTo(x+5,330);c.fillStyle=((i%2)+2)%2?RO:BA;c.fill()}
 for(let x=Math.floor(a/20)*20;x<b;x+=20){c.beginPath();c.moveTo(x-7,-150);c.lineTo(x,-56);c.lineTo(x+7,-150);c.fillStyle=BA;c.fill()}}
const dios=[{ropa:'larga',cara:{barba:2,corona:1},at:(G)=>raya([ad(G,[-12,-7]),ad(G,[-3,3]),ad(G,[3,-3]),ad(G,[13,7])],4,OR)},{ropa:'larga',cara:{barba:2},at:G=>{lanza(52,70)(G);const a=ad(G,[0,52]);raya([ad(a,[-9,18]),ad(a,[-8,2]),ad(a,[8,2]),ad(a,[9,18])],2.4,OR)}},{ropa:'larga',cara:{casco:OR,melena:1},at:lanza(52,70)},{ropa:'larga',cara:{riz:1,melena:1,pelo:OR,contorno:LN},at:G=>{raya([ad(G,[2,-4]),ad(G,[-6,10]),ad(G,[-3,26])],3,OR);raya([ad(G,[2,-4]),ad(G,[14,8]),ad(G,[15,26])],3,OR);for(let i=0;i<4;i++)raya([ad(G,[1+i*3,2]),ad(G,[-1+i*3.4,22])],.8,BL);raya([ad(G,[-4,22]),ad(G,[15,22])],2,OR)}},{ropa:'larga',cara:{barba:1,gorro:OR},at:lanza(20,60)}];
function andas(x,t,i,fil,v){const d=v*t+i*17;for(const[k,ox]of[[0,-62],[1,58]]){const p=paso(d+k*24,36,9);figura({x:x+ox,...p,ropa:'corta',lar:30,inc:1,cara:{barba:k,riz:k?0:0},bF:[50,80,'puno'],bB:[66,58,'puno'],q:t*5+k,tela:BA})}
 const b=Math.sin(d/18)*1.3+134;c.save();c.translate(x,b);forma([[-84,-4],[84,-4],[84,0],[-84,0]],OR,{recto:1,w:1.2});forma([[-34,0],[34,0],[30,5],[-30,5]],BL,{recto:1,w:1.2});
 const g=fil?{ropa:'larga',cara:FI,at:lanza(40,70)}:dios[i%dios.length];figura({x:-3,y:5,e:fil?.5:.47,cad:95,pie:[9,7,0,-9,7,0],piel:OR,tela:BL,ropa:g.ropa,cara:{...g.cara,tuerto:0},bF:[40,70,'puno'],enF:g.at,bB:[8,10,'puno'],q:0});
 if(fil)for(let k=0;k<11;k++){const a=.25+k/10*2.64;raya([[Math.cos(a)*36,50+Math.sin(a)*43-4],[Math.cos(a)*45,50+Math.sin(a)*51-4]],2,OR)}c.restore()
 for(const[k,ox]of[[0,-62],[1,58]]){const S=[x+ox+9,140];}}
const guardia=(x,o)=>figura({x,ropa:'coraza',capa:'#5b2018',cara:{casco:OR,barba:1},bota:RO,bF:[32,72,'puno'],enF:lanza(100,112),bB:[30,86,'puno'],enB:escudo(),...o});
function mundo(t,a,b){ // sólo lo que se ve
 const ve=(x,m=140)=>x>a-m&&x<b+m;
 // 1 · procesión
 if(t<12.7)for(let i=0;i<7;i++){const x=430+52*t-i*205;if(ve(x))andas(x,t,i,i==5,52)}
 // 2 · el teatro
 if(t>11&&t<23.3&&b>S2-700&&a<S2+800){const X=S2,go=x=>x+X;
  const tF=cl((t-12)/7.6),xF=-215+tF*7.6*38,anda=t<19.6,p=paso(xF+215,38,9),her=ss(20.35,20.6,t),cae=ss(21.3,22.3,t);
  for(let i=0;i<3;i++){const t1=14.6+i*.18,xg=-330-i*62+38*(Math.min(t,t1)-12),q=paso(xg+i*20,38,9);const an=t<t1;const pa=an?q:{pie:[9,7,0,-10,7,0],cad:94};guardia(go(xg),{...pa,q:t*2+i,inc:0})}
  if(t<18.4||1){const ox=215;columna(go(ox));columna(go(ox+240));forma([[go(ox-24),205],[go(ox+264),205],[go(ox+264),217],[go(ox-24),217]],BA,{recto:1});for(let i=0;i<9;i++)raya([[go(ox-10+i*30),207],[go(ox-10+i*30),215]],3,NG)}
  // gradas con público
  for(let f=0;f<3;f++){const y=f*34,x0=ox2(f);forma([[go(x0-10),0],[go(x0+190),0],[go(x0+190),y+30],[go(x0-10),y+30]],f%2?BA:'#c4632f',{recto:1,w:1.6})}
  for(let f=2;f>=0;f--)for(let i=0;i<1;i++){const su=ss(20.5,20.9,t-f*.12);figura({x:go(ox2(f)+18),y:f*34+30,dir:-1,e:.62,cad:44,hx:-4,pie:[26,-30+7+10,0,20,-30+17,0],lar:-10,ropa:'larga',tela:f%2?BL:BA,cara:{barba:f==1?1:0,ceja:su*2},inc:4-su*10,bF:[40+su*100,60-su*30,'abierta'],bB:[30+su*110,50,'abierta'],q:f})}
  // Filipo
  const manda=ss(13.6,14.2,t)*(1-ss(15.4,16,t));
  const pie=anda?p:{pie:[lerp(9,16,her),7,0,-10-her*8,7,0],cad:94-her*6};
  figura({x:go(xF-her*7),...pie,inc:2-her*16,cab:-her*22,ropa:'larga',tela:BL,vi:4,viento:anda?5:her*8,q:t*(anda?4:2),cara:{...FI,boca:-her*2,ceja:her*2},bF:[lerp(24,105,her)+(anda?p.sw*8:0),lerp(58,20,her),'abierta'],bB:[lerp(-6,-62,manda)-her*70,lerp(24,-4,manda),'abierta'],sangre:ss(20.45,22,t),giro:rad(cae*86),y:cae*17,py:0});
  // Pausanias
  const sal=ss(17.6,19.9,t),emb=ss(20.05,20.38,t),sac=ss(19.0,19.7,t);const xP=lerp(258,xF+112,sal)-emb*38;const an=t>17.6&&t<19.9,q=paso((258-xP),32,8);
  const pp=an?q:{pie:[lerp(9,38,emb),7,0,lerp(-9,-26,emb),7,-emb*.2],cad:94-emb*15};
  if(t<22.6)figura({x:go(xP),dir:-1,...pp,inc:3+emb*20,ropa:'corta',capa:'#3b2a20',vuelo:emb*26+sal*5,cara:{barba:1,gorro:BL,ceja:sac*2.4},bB:[20-emb*70,30,'puno'],bF:[lerp(lerp(12,-28,sac),80,emb),lerp(lerp(40,62,sac),20,emb),'puno'],enF:sac>.05?punal:null,q:t*3,fib:1});
  if(t>20.38)grietas(go(xF+2),124,cl((t-20.4)/1.0)*1.25,cl((t-20.9)/2.2)*1.2);
 }
 // 3 · la huida
 if(t>21.8&&t<28.95&&b>S3-900&&a<S3+900){const X=S3,v=185;const xq=t=>-560+v*(Math.min(t,25.5)-22.4);
  for(const[x,d,k]of[[330,0,BL],[475,1,'#b9772f']])caballo({x:X+x,q:t*3+d,cab:Math.sin(t*1.7+d)*5+ss(25.4,25.8,t)*12,col:k,pata:Math.max(0,Math.sin(t*5+d*2))*ss(25.4,25.8,t)*8});
  parra(X+78,0,1);
  const x=xq(t),p=paso(x+600,64,24),tr=ss(25.45,25.95,t),lev=ss(26.3,27,t);
  figura({x:X+x+tr*22,...(tr>0?{pie:[lerp(p.pie[0],-14,tr),7+tr*4,0,lerp(p.pie[3],-38,tr),7+tr*22,-tr*.9],cad:90-tr*4}:{pie:p.pie,cad:p.cad-3}),inc:16+tr*8-lev*20,cab:tr*-24,giro:rad(-tr*68+lev*24),py:4,y:tr*7,ropa:'corta',capa:'#3b2a20',vuelo:30-tr*24,cara:{barba:1,gorro:tr<.3?BL:0,ceja:2,boca:-1},bF:tr>0?[lerp(p.sw*-52,120,tr),lerp(60,20,tr),'abierta']:[p.sw*-52,62,'puno'],bB:tr>0?[lerp(p.sw*52,96,tr),40,'abierta']:[p.sw*52,62,'puno'],q:t*9});
  if(tr>.3)forma([[12.6,20],[12,23.4],[7,25],[6,30],[-5,31.4],[-10,26],[-15,23],[-16,19.6],[-8,20.4],[4,21.4]].map(q=>ad([X+x+70+tr*34,-13+Math.sin(tr*3.1)*50],rot(q,-tr*6.2))),BL,{w:1.2});
  for(let i=2;i>=0;i--){const fin=-14-i*46,xx=Math.min(-560-150-i*74+v*1.04*(t-22.4),fin),cor=xx<fin,q=paso(xx+i*37+900,62,22),ll=ss(26.5,26.95,t-i*.07);figura({x:X+xx,...(cor?{pie:q.pie,cad:q.cad-2}:{pie:[26,7,0,-24,7,-.15],cad:86}),inc:cor?13:8+ll*10,ropa:i==1?'coraza':'corta',capa:i==1?'#5b2018':RO,vuelo:cor?28:12,cara:i==1?{casco:OR,barba:1}:{barba:i?1:0,ceja:2},bota:i==1?RO:0,bF:[cor?70:lerp(80,96,ll),cor?70:lerp(70,8,ll),'puno'],enF:lanza(70,60,rad(cor?74:lerp(82,104,ll))),bB:cor?[q.sw*40,60,'puno']:[-30,20,'puno'],q:t*8+i,fib:i!=1})}
 }
 // 4 · el rey nuevo
 if(t>28.3&&b>S4-800&&a<S4+800){const X=S4;const ac=ss(30.4,30.9,t),alz=ss(29.3,30.3,t);
  figura({x:X+8,y:17,cad:94,pie:[9,7,.5,-6,7,.6],ropa:'larga',tela:BL,cara:FI,cab:-4,giro:rad(87),bF:[8,8,'abierta'],bB:[-10,6,'abierta'],sangre:0,q:1});
  c.beginPath();c.ellipse(X-112,5,ss(27,33,t)*58+18,3.4,0,0,7);c.fillStyle=RO;c.fill();
  figura({x:X+58,dir:-1,pie:[10,7,0,-9,7,0],cad:95,ropa:'corta',capa:RO,vuelo:5+Math.sin(t*1.4)*2,fib:1,cara:{...AL,ceja:1},inc:lerp(9,-1,alz),cab:lerp(-26,2,alz),bF:[lerp(26,12,alz),lerp(34,30,alz),lerp(0,1,alz)>.6?'puno':'abierta'],bB:[-6,16,'puno'],q:t*1.6});
  const L=[[150,-1],[212,-1],[274,-1],[336,-1],[-235,1],[-297,1],[-359,1],[-421,1]];
  L.forEach(([x,d],i)=>{const g=ss(0,.35,t-30.4-i*.09),s=g*(1+.12*Math.sin(t*9+i*2));guardia(X+x,{dir:d,pie:[9,7,0,-10,7,0],cad:94,q:t*1.5+i,bF:[lerp(32,118,s),lerp(72,44,s),'puno'],enF:lanza(lerp(100,26,g),lerp(112,96,g)),cab:g*-7,cara:i%3==1?{barba:1,gorro:BL}:{casco:OR,barba:1}})})
 }}
const ox2=f=>310+f*34;
// cámara: [t, x, y, zoom, radio de la vasija]
const CAM=[[0,-330,78,.95,330],[3.4,-150,80,.98,330],[5.6,-60,108,3.35,820],[11.2,-250,108,3.35,820],[12.6,S2-150,108,3.35,820],[17,S2+30,108,3.35,820],[19.9,S2+95,112,4.3,820],[20.4,S2+88,118,5.1,820],[22.1,S2+80,108,3.9,820],[23.1,S3-470,108,3.35,820],[25.4,S3+60,104,3.35,820],[26.95,S3+66,86,4.0,820],[27.65,S3+395,100,3.5,820],[28.35,S3+412,100,3.5,820],[29.1,S4-40,108,3.35,820],[30.9,S4-20,108,3.35,820],[33.2,S4+52,150,6.4,820],[34,S4+52,150,6.4,820],[36.2,S4+20,78,.95,330],[37,S4+35,78,.95,330]];
function camara(t){let i=1;while(i<CAM.length-1&&t>CAM[i][0])i++;const A=CAM[i-1],B=CAM[i],k=cl((t-A[0])/(B[0]-A[0]));const P=CAM[Math.max(0,i-2)],N=CAM[Math.min(CAM.length-1,i+1)];const h=B[0]-A[0];
 return[1,2,3,4].map(j=>{const f=v=>j==3?Math.log(v[j]):v[j];const sl=(a,b,d)=>{const x=(f(b)-f(a))/(b[0]-a[0]||1),y=(f(d)-f(b))/(d[0]-b[0]||1);return x*y<=0?0:2*x*y/(x+y)};const m0=i>1?sl(P,A,B):0,m1=i<CAM.length-1?sl(A,B,N):0,k2=k*k,k3=k2*k;const v=(2*k3-3*k2+1)*f(A)+(k3-2*k2+k)*h*m0+(-2*k3+3*k2)*f(B)+(k3-k2)*h*m1;return j==3?Math.exp(v):v})}
const TXT=[[4.9,8.1,'Egas, año 336 antes de Cristo. El rey Filipo casa a su hija.'],[8.4,12.2,'Desfilan los doce dioses. Y una estatua más: la suya.'],[13.2,16.9,'Para que todos lo vean solo, manda atrás a su guardia.'],[17.5,20.2,'Pausanias también es de la guardia.'],[23,25.6,'Corre hacia los caballos que le esperan.'],[27.35,28.75,'Esperaba más de un caballo.'],[29.1,31.1,'Alejandro tiene veinte años. Ya es rey.'],[31.3,34.3,'¿Quién más pensaba huir?']];
const perfil=[[-150,1],[-215,.93],[-300,.72],[-372,.45],[-402,.33],[-410,.40],[-432,.50],[-446,.50]],perfA=[[330,1],[352,.995],[384,.93],[410,.77],[424,.58],[438,.42],[500,.345],[548,.36],[566,.47],[584,.50],[596,.49]];
function cuadro(t){t=cl(t,0,DUR-.001);const[X,Y,z0,R]=camara(t);const g=cx2;let z=z0,sx=0,sy=0;const gol=t-20.38;if(gol>0&&gol<.5){const a=(1-gol/.5)*13;sx=Math.sin(gol*95)*a;sy=Math.cos(gol*80)*a*.7}
 const yb=H/2+sy+Y*z,vaso_=0;const vaso=cl((3.2-z)/1.4),dx=(1-ss(1,3.2,z))*300,mx=W/2+sx+dx;
 g.setTransform(Q,0,0,Q,0,0);g.globalAlpha=1;g.fillStyle='#0a0706';g.fillRect(0,0,W,H);
 if(vaso>0){const l=g.createRadialGradient(mx-60,H*.38,60,mx,H*.5,W*.62);l.addColorStop(0,'#5a3a28');l.addColorStop(.5,'#2a1a13');l.addColorStop(1,'#0b0706');g.fillStyle=l;g.fillRect(0,0,W,H);
  const pie=yb+446*z;g.fillStyle='#120b08';g.fillRect(0,pie-6,W,H);const s=g.createRadialGradient(mx,pie,20,mx,pie,R*z*1.3);s.addColorStop(0,'rgba(0,0,0,.8)');s.addColorStop(1,'rgba(0,0,0,0)');g.save();g.translate(0,pie*.86);g.scale(1,.14);g.fillStyle=s;g.fillRect(0,-H*3,W,H*9);g.restore();
  // asas
  for(const s of[-1,1]){g.beginPath();g.moveTo(mx+s*R*.36*z,yb-540*z);g.bezierCurveTo(mx+s*R*.98*z,yb-575*z,mx+s*R*1.02*z,yb-450*z,mx+s*R*.80*z,yb-398*z);g.lineWidth=27*z;g.strokeStyle='#050303';g.stroke();g.lineWidth=24*z;g.strokeStyle='#17100d';g.stroke();g.lineWidth=3*z;g.strokeStyle='rgba(255,220,190,.18)';g.stroke()}}
 const cu=(P)=>{const s=[...P];g.beginPath();s.forEach((p,i)=>i?g.lineTo(mx-p[1]*R*z,yb-p[0]*z):g.moveTo(mx-p[1]*R*z,yb-p[0]*z));s.reverse().forEach(p=>g.lineTo(mx+p[1]*R*z,yb-p[0]*z));g.closePath()};
 const todo=[...[...perfil].reverse().map(p=>[p[0],p[1]]),...perfA];const suav=(()=>{const o=[];for(let i=0;i<todo.length-1;i++)for(let k=0;k<5;k++){const a=todo[Math.max(0,i-1)],b=todo[i],d=todo[i+1],e=todo[Math.min(todo.length-1,i+2)],u=k/5,f=j=>.5*((2*b[j])+(-a[j]+d[j])*u+(2*a[j]-5*b[j]+4*d[j]-e[j])*u*u+(-a[j]+3*b[j]-3*d[j]+e[j])*u*u*u);o.push([f(0),Math.min(1,f(1))])}o.push(todo[todo.length-1]);return o})();
 cu(suav);g.fillStyle=NG;g.fill();
 // friso
 const XM=Math.min(R*.9995,(W/2+20+dx)/z),th=Math.asin(XM/R),uM=R*th,sc=Math.min(z,1150/uM);c=oc;c.setTransform(Q,0,0,Q,0,0);c.fillStyle=NG;c.fillRect(0,0,2300,H);const oy=Math.min(H,H/2+Y*sc+sy);c.setTransform(sc*Q,0,0,-sc*Q,(1150-X*sc)*Q,(H/2+Y*sc)*Q);const a=X-uM,b=X+uM;
 cenefas(a,b);mundo(t,a,b);
 c.save();c.scale(1,-1);const T=360;for(let x=Math.floor(a/T)*T;x<b;x+=T)c.drawImage(tex,x,-335,T,T),c.drawImage(tex,x,25,T,T);c.restore();
 const yT=vaso>0?Math.max(0,H/2+Y*sc-330*sc):0,yB=vaso>0?Math.min(H,H/2+Y*sc+150*sc):H;const paso_=vaso>0?3:8,n0=Math.max(0,mx-R*z),n1=Math.min(W,mx+R*z);
 for(let x=n0;x<n1;x+=paso_){const xa=(x-mx)/z/R,xb=(Math.min(x+paso_,n1)-mx)/z/R;const ua=Math.asin(cl(xa,-1,1))*R*sc+1150,ub=Math.asin(cl(xb,-1,1))*R*sc+1150;const bow=(1-Math.sqrt(1-Math.min(1,xa*xa)))*R*z*.10;
  g.drawImage(off,ua*Q,yT*Q,Math.max(.6,ub-ua)*Q,(yB-yT)*Q,x,(yT-H/2)*z/sc+H/2+sy-bow,paso_+.6,(yB-yT)*z/sc)}
 if(vaso>0){ // adornos del cuello y cintas
  g.save();cu(suav);g.clip();g.globalAlpha=vaso;const ci=(y,h,r,col)=>{g.beginPath();g.ellipse(mx,yb-y*z,r*R*z,r*R*z*.10,0,Math.PI,0,true);g.strokeStyle=col;g.lineWidth=h*z;g.stroke()};ci(-212+30,3,.98,BA);ci(-308+20,2.4,.72,BA);ci(560,4,.44,BA);ci(436,3,.44,BA);for(let i=-9;i<=9;i++){const s=Math.sin(i/9.6*1.5),x=mx+s*R*.35*z;g.beginPath();g.ellipse(x,yb-(486+(1-Math.cos(i/9.6*1.5))*12)*z,5.4*z*Math.cos(i/9.6*1.5)+.4,26*z,0,0,7);g.fillStyle=i%2?RO:BA;g.fill()}
  g.restore();g.save();cu(suav);g.clip()}
 // luz del horno: brillo del barniz y caída a los lados
 const lx=g.createLinearGradient(vaso?mx-R*z:0,0,vaso?mx+R*z:W,0);const w=vaso;lx.addColorStop(0,`rgba(0,0,0,${.55+.3*w})`);lx.addColorStop(.16,'rgba(0,0,0,.2)');lx.addColorStop(.27,'rgba(255,225,195,.10)');lx.addColorStop(.31,'rgba(255,235,215,.19)');lx.addColorStop(.36,'rgba(255,225,195,.07)');lx.addColorStop(.5,'rgba(0,0,0,0)');lx.addColorStop(.78,'rgba(0,0,0,.26)');lx.addColorStop(1,`rgba(0,0,0,${.62+.3*w})`);g.fillStyle=lx;g.fillRect(0,0,W,H);if(vaso>0)g.restore();
 g.globalCompositeOperation='overlay';g.fillStyle=g.createPattern(capa,'repeat');g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
 if(gol>0&&gol<.22){g.fillStyle=`rgba(240,226,198,${.8*(1-gol/.22)})`;g.fillRect(0,0,W,H)}
 // palabras
 if(!window.SINTXT)for(const[A,B,s]of TXT)if(t>A&&t<B){const q=ss(A,A+.45,t)*(1-ss(B-.4,B,t));const f=g.createLinearGradient(0,H-230,0,H);f.addColorStop(0,'rgba(8,5,4,0)');f.addColorStop(.55,`rgba(8,5,4,${.86*q})`);f.addColorStop(1,`rgba(8,5,4,${.95*q})`);g.fillStyle=f;g.fillRect(0,H-230,W,230);g.globalAlpha=q;g.font='50px Didot2,serif';g.textAlign='center';g.fillStyle='#f3e8d2';g.fillText(s,W/2,H-62);g.globalAlpha=1}
 const ti=ss(.7,1.5,t)*(1-ss(3.4,4.1,t))+ss(35.5,36.2,t);if(ti>0){g.globalAlpha=ti;g.fillStyle='#f3e8d2';g.textAlign='left';g.font='92px Didot2,serif';g.fillText('Alejandro',120,H/2-6);g.font='40px Didot2,serif';g.fillStyle='#e0a070';g.fillText(t<10?'La muerte de Filipo':'Capítulo primero: Egas',124,H/2+58);g.globalAlpha=1}
 const ne=Math.max(1-ss(0,.8,t),ss(36.6,37,t)*.0);if(ne>0){g.fillStyle=`rgba(0,0,0,${ne})`;g.fillRect(0,0,W,H)}
}

function calidad(q){Q=q;K.width=1920*q;K.height=1080*q;off.width=2300*q;off.height=1080*q}
