// «Más mundo»: el viejo y el niño; el niño cruza la montaña y sale rey; detrás hay más mundo. Y luego: el caballo que llora, la flor, el hombre de bronce.
const TW={pregunta:6.2,dice:9.6,anda:12.6,entra:16.2,sale:17.4,mas:19.2,sonrie:21.0,rompe:29.6,fin:30.4};
const M1=330,TI='#5a2f1c',TJ='#7c3d22',TO='#8e4a28';
function monte(x,w,h,col,s,o={}){const r=rng(s),P=[[x-w,-3]],n=15;for(let i=1;i<n;i++){const u=i/n,k=1-Math.abs(u*2-1);P.push([x-w+2*w*u,h*Math.pow(k,.86)*(1-.10*(i%2))+(r()-.5)*h*.09])}P.push([x+w,-3]);forma(P,col,{recto:1,st:BA,w:o.w||2});
 for(let i=2;i<n;i+=2){const p=P[i];raya([p,[p[0]+(p[0]<x?-1:1)*w*.05+4,p[1]*.72],[p[0]+(p[0]<x?-1:1)*w*.02,p[1]*.40]],1,BA)}
 for(let i=0;i<w*.5;i++){const q=(r()*2-1)*.9,y=r()*h*(1-Math.abs(q))*.92;c.beginPath();c.arc(x+q*w,y,.9+r()*1.1,0,7);c.fillStyle=BL;c.globalAlpha=.42;c.fill();c.globalAlpha=1}}
// caballo que anda: las cuatro patas con su paso; d = lo que lleva andado
function jaca(o){c.save();c.translate(o.x,o.y||0);c.scale((o.dir||1)*(o.e||1),o.e||1);const h=o.col||BL,g=o.cab||0,d=o.d||0,b=Math.sin(d/13)*1.2;
 const pie=f=>{let u=((d/62+f)%1+1)%1;return u<.6?[lerp(23,-23,u/.6),7]:[lerp(-23,23,ss(0,1,(u-.6)/.4)),7+15*Math.sin((u-.6)/.4*Math.PI)]};
 const pata=(A,f,del,t)=>{const p=o.quieto?[[2,7],[-3,7],[4,7],[-2,7]][f*4|0]:pie(f),B=[A[0]+p[0],p[1]],J=ik([A[0],A[1]+b],[B[0],B[1]],del?33:38,del?36:38,del?1:-1);miembro([A[0],A[1]+b],J,B,del?[[0,9],[.4,5.4],[.55,4.6],[1,3]]:[[0,15],[.3,8],[.5,5],[1,3]],del?[[0,9],[.4,5],[.55,4.4],[1,3]]:[[0,14],[.3,7],[.5,5.4],[1,3]],t);forma([[-4,3],[4,3],[8,-7],[-5,-7]].map(q=>ad(B,q)),NG,{recto:1,st:BA,w:1.2})};
 const lej=o.lej||'#cdbd9c';pata([40,72],.5,1,lej);pata([-44,80],.25,0,lej);
 const co=[[-56,100],[-74,96],[-80,70],[-74+Math.sin(o.q||0)*5,34]].map(p=>[p[0],p[1]+b]);raya(co,9,BA);raya(co,7,o.crin||NG);
 pata([42,74],0,1,h);
 const G=p=>{const q=rot([p[0]-40,p[1]-100],rad(g)*cl((p[1]-95)/40));return[q[0]+40,q[1]+100+b]};
 forma([[-60,96],[-48,109],[-24,108],[4,103],[24,109],[36,128],[48,150],[56,160],[60,167],[63,159],[72,154],[88,136],[91,128],[86,123],[78,127],[68,134],[62,130],[60,112],[56,92],[48,76],[30,70],[0,66],[-28,70],[-36,66],[-52,72],[-62,84]].map(G),h);
 pata([-44,82],.75,0,h);
 const cr=[[24,110],[34,130],[46,153],[57,165]],la=o.larga||0;for(let i=0;i<(la?8:9);i++){const u=i/8*2.99,k=Math.floor(u),p=lp(cr[k],cr[k+1],u-k);if(la){const a=G(p),l=la*(16+58*(i/8))+Math.sin((o.q||0)*.8+i)*2;forma([[a[0]+3,a[1]+2],[a[0]-5,a[1]-2],[a[0]-6+Math.sin(i+(o.q||0))*2,a[1]-l],[a[0]+2,a[1]-l*.72]],o.crin||NG,{st:BA,w:1})}else forma([[0,0],[-9,-2],[-13,-12],[-3,-9]].map(q=>G(ad(p,q))),o.crin||NG,{st:BA,w:1})}
 if(o.cierra){raya([[66,146],[70,144.6],[74,146]].map(G),1.5)}else{c.beginPath();c.arc(...G([70,147]),1.9,0,7);c.fillStyle=LN;c.fill()}raya([[66,150],[71,150.6],[75,147]].map(G),.9);raya([[87,127],[82,130]].map(G),.9);
 if(!o.suelto){raya([[62,157],[70,138],[80,128]].map(G),1.6,RO);raya([[82,138],[74,130]].map(G),1.6,RO);raya([[80,131],[64,112],[36,104]].map(G),1.4,RO)}
 raya([[34,104],[42,90],[44,78]].map(p=>[p[0],p[1]+b]),.8);raya([[-30,100],[-30,84],[-38,74]].map(p=>[p[0],p[1]+b]),.8);const ojo=G([70,146]),mor=G([88,126]);if(o.jinete)o.jinete(b);c.restore();return{ojo,mor}}
const VIEJO=(x,t,o)=>figura({x,cad:93,pie:[12,7,0,-12,7,0],inc:6,ropa:'larga',tela:BL,capa:null,borde:OR,q:t,cara:{barba:2,pelo:'#e6d8bd',contorno:LN},...o});
const NIÑO={riz:1,melena:1,pelo:'#b9772f',contorno:'#5a3214'};
const NIK='#c98a3a';
function sale_(x,t){ // el rey a caballo: diadema, capa, el brazo adelante
 const d=(x-M1)*1,so=ss(TW.sonrie,TW.sonrie+.8,t);jaca({x,d,e:.86,q:t*3,col:TO,crin:NG,lej:'#5a2f1c',cab:-3+Math.sin(d/13)*2,jinete:b=>{}});
 // el caballo negro lleva el contorno de barro
 figura({x:x-6,y:38+Math.sin(d/13)*1.1,e:.80,dir:1,cad:60,pie:[24,16,-.15,20,18,-.1],lar:26,inc:2,cab:-4,ropa:'coraza',tela:BL,capa:RO,vuelo:13+Math.sin(t*3)*4,borde:OR,bota:TO,q:t*3,cara:{...NIÑO,diadema:1,boca:-so*1.6},bF:[lerp(48,86,ss(TW.mas,TW.mas+1,t)),lerp(46,6,ss(TW.mas,TW.mas+1,t)),t>TW.mas?'abierta':'puno'],bB:[34,56,'puno']})}
function hombres(x0,t,n){for(let i=n-1;i>=0;i--){const x=x0-i*38-((i*7)%5)*2;if(x<M1-20)continue;const k=ss(M1+10,M1+60,x);c.globalAlpha=1;const p=paso(x+i*19,40,9);figura({x,e:.66,...p,inc:7,cab:-3,ropa:i%3?'corta':'coraza',tela:[BA,TO,BL][i%3],capa:i%2?'#5b2018':null,vuelo:5+Math.sin(t*2+i)*2,bota:i%3?null:RO,q:t*4+i,cara:i%3?{barba:i%2,riz:i%2}:{casco:OR,barba:1},bF:[26,74,'puno'],enF:lanza(108,96,.10+.02*Math.sin(i*3)),bB:[lerp(-20,20,(Math.sin((x+i*19)/14)+1)/2),30,'puno'],enB:i%3==1?null:escudo(19)})}}
const nom=(s,x,y,h,k,col=BL)=>{const a=ancho(s,h);texto(s,x-a/2,y,h,col,k)};
// posiciones: el niño anda hacia la montaña, desaparece detrás y sale rey
const xN=t=>lerp(26,M1-20,ss(TW.anda,TW.entra+.6,t)**1),xR=t=>M1+10+Math.max(0,t-TW.sale)*47;
function mundoA(t){const pr=ss(TW.pregunta-.6,TW.pregunta+.5,t),di=ss(TW.dice-.2,TW.dice+1,t),an=t>TW.anda;
 // lo que hay más allá: una cordillera tras otra, que suben al abrirse el plano
 for(let j=5;j>=0;j--){const k=ss(TW.sale+.2+j*.45,TW.sale+2.0+j*.6,t);if(k<=0)continue;const y=-(1-k)*200;c.save();c.translate(0,y);monte(M1+300+j*230,150+(j%2)*40,120+((j*37)%60)+j*6,j%2?TI:TJ,50+j);c.restore()}
 if(t>TW.sale-.4){hombres(xR(t)-118,t,26);sale_(xR(t),t)}
 // el niño, visto de espaldas a nadie: anda y se mete detrás
 const xn=xN(t),p=an?paso(xn/.62,34,9):{pie:[11,7,0,-10,7,0],cad:95};
 if(t<TW.entra+1)figura({x:xn,dir:an||pr>.3?1:-1,e:.62,...p,inc:an?6:-lerp(2,7,pr),cab:an?-6:-lerp(6,20,pr)*(1-di)-di*8,ropa:'corta',tela:BA,borde:OR,q:t*(an?5:1.5),cara:{...NIÑO,boca:t>TW.pregunta&&t<TW.pregunta+2?Math.sin(t*13)*.8:0,ceja:-1.4*pr},bF:an?[Math.sin(xn/12)*26,24,'puno']:[lerp(12,lerp(84,96,di),pr),lerp(20,4,pr),pr>.4?'abierta':'puno'],bB:an?[-Math.sin(xn/12)*26,24,'puno']:[-10,22,'puno']});
 monte(M1,128,204,TI,9,{w:2.4});
 // el viejo: rollo en una mano; con la otra señala
 VIEJO(-52,t,{dir:1,inc:lerp(9,2,di)-ss(TW.anda+.8,TW.anda+2.2,t)*-4,cab:lerp(16,-6,di)+ss(TW.anda+.8,TW.anda+2.2,t)*8,cara:{barba:2,pelo:'#e6d8bd',contorno:LN,ceja:lerp(0,-1.4,pr)+di,boca:t>TW.dice&&t<TW.dice+2?Math.sin(t*11)*.7:0},bF:[lerp(18,96,di)-ss(TW.anda+1,TW.anda+2.4,t)*70,lerp(62,4,di)+ss(TW.anda+1,TW.anda+2.4,t)*30,di>.4?'abierta':'puno'],bB:[-14,54,'puno'],enB:G=>{forma([[-3,-17],[3,-17],[3,17],[-3,17]].map(q=>ad(G,rot(q,.5))),BL,{recto:1,w:1.3});for(const s of[-17,17])raya([[-4.6,s],[4.6,s]].map(q=>ad(G,rot(q,.5))),2.6,TO)}});
 columna(-150,205);columna(-226,205);
 nom('ΑΡΙΣΤΟΤΕΛΗΣ',-56,214,13.5,ss(.9,2.6,t),OR);nom('ΑΛΕΞΑΝΔΡΟΣ',34,152,11.5,ss(2.6,4.2,t),OR);
 {const k=ss(TW.sale+.9,TW.sale+2.6,t);if(k>0)nom('ΑΛΕΞΑΝΔΡΟΣ',xR(t)+4,206,13.5,k,OR)}}
function camM(t){const a=TW,L=[[0,-6,150,3.6],[a.pregunta-.5,-4,132,3.75],[a.dice-.6,-2,126,4.3],[a.anda-.2,60,112,2.75],[a.entra+.5,M1-30,104,2.9],[a.sale+1.2,M1+66,110,3.0],[a.mas+.8,M1+210,112,2.0],[a.sonrie+.7,xR(a.sonrie+.7)+6,128,4.1],[a.sonrie+2.4,xR(a.sonrie+2.4)-10,126,3.7],[a.rompe-1.2,xR(a.rompe-1.2)-230,108,1.92],[a.fin,xR(a.fin)-190,112,2.1]];let i=1;while(i<L.length-1&&t>L[i][0])i++;const A=L[i-1],B=L[i],k=ss(0,1,(t-A[0])/(B[0]-A[0]));return[lerp(A[1],B[1],k),lerp(A[2],B[2],k),Math.exp(lerp(Math.log(A[3]),Math.log(B[3]),k))]}
// ---- las islas que no puso en ningún mapa ----
const TK={flor:3.6,talos:8.2,fin:17};
function mundoB(t){ // el caballo que llora
 const q=ss(0,2.4,t);mar_(-420,420,20,t,.8);forma([[-190,-6],[-168,16],[-120,25],[-20,29],[90,27],[160,17],[190,-6]],TI,{st:BA,w:2.2});
 c.save();c.translate(0,27);const o=jaca({x:-14,e:.98,quieto:1,suelto:1,cab:lerp(-26,-47,q)+Math.sin(t*1.1)*1.2,larga:1.0,q:t*1.4,col:'#c4632f',lej:'#7c3d22',crin:OR,cierra:t%2.7>2.45||q>.97&&t%1.9<.5});
 // las lágrimas: caen del ojo al suelo y hacen un charco
 for(let i=0;i<7;i++){const u=((t*.62+i/7)%1),x=-14+(o.ojo[0]+4)*.98,y=lerp(o.ojo[1]*.98-4,1,u*u);c.beginPath();c.ellipse(x+Math.sin(i*4)*1.2,y,1.7,3.1*(1+u),0,0,7);c.fillStyle=BL;c.fill();c.strokeStyle=LN;c.lineWidth=.6;c.stroke()}
 for(let k=0;k<3;k++){c.beginPath();c.ellipse(-14+(o.ojo[0]+4)*.98,0,5+k*7+((t*6)%7),1.5+k*.8,0,0,7);c.strokeStyle=BL;c.globalAlpha=.7-k*.2;c.lineWidth=1.1;c.stroke();c.globalAlpha=1}c.restore()}
function loto(x,y,s,a,t){c.save();c.translate(x,y);c.scale(s,s);raya([[0,0],[-3,-18],[2,-40]],3.2,BA);raya([[0,0],[-3,-18],[2,-40]],1.8,'#6d7a3a');for(const[k,l,f]of[[-1.15,17,RO],[1.15,17,RO],[-.75,22,BA],[.75,22,BA],[-.36,26,BL],[.36,26,BL],[0,28,BL]]){const r=k*a;forma([[0,0],[-5.4,l*.5],[0,l],[5.4,l*.5]].map(p=>rot(p,-r)),f,{w:1.1});raya([[0,2],[0,l*.8]].map(p=>rot(p,-r)),.6)}c.restore()}
function mundoC(t){ // la flor: come, y la casa se borra
 const co=ss(.8,2.0,t),ol=ss(2.2,4.0,t);mar_(120,460,16,t,.8);forma([[-300,-6],[-300,22],[40,22],[120,14],[190,-6]],TI,{st:BA,w:2.2});
 // la casa, en su cabeza
 c.save();c.globalAlpha=(1-ol)*.95;c.translate(96,132);forma([[-26,0],[26,0],[26,30],[-26,30]],BL,{recto:1});forma([[-32,30],[32,30],[0,50]],RO,{recto:1,st:BA,w:1.4});forma([[-6,0],[6,0],[6,18],[-6,18]],LN,{recto:1});figura({x:-14,e:.21,dir:-1,cad:93,pie:[10,7,0,-10,7,0],ropa:'larga',tela:BA,q:t,cara:{riz:1,melena:1},bF:[120+Math.sin(t*4)*14,10,'abierta'],bB:[8,10,'puno']});for(let i=0;i<3;i++){c.beginPath();c.arc(66-96-i*8,-14-i*11-2,3.4-i*.8,0,7);c.fillStyle=BL;c.fill()}c.restore();
 // el que se olvida, sentado
 figura({x:4,y:20,dir:1,e:.92,cad:20,pie:[52,2,.05,44,1,.1],lar:-14,inc:-lerp(4,17,ol),cab:lerp(6,-20,ol),ropa:'corta',tela:BL,capa:RO,vuelo:2,borde:OR,q:t,cara:{barba:1,riz:1,ceja:-1.6*ol,boca:-1.3*ol},bF:[lerp(60,92,co)-ol*34,lerp(50,66,co)-ol*20,'puno'],enF:G=>loto(G[0],G[1]+4,.62,lerp(1,.55,co),t),bB:[-34,20,'abierta']});
 for(let i=0;i<9;i++){const x=-150+i*27+((i*13)%9)*2+(i>4?92:0),h=.5+((i*7)%5)*.09;loto(x,22+40*h,h,.8+.12*Math.sin(t*1.2+i),t)}
 for(let i=0;i<8;i++){const u=(t*.16+i/8)%1,x=lerp(-160,200,((i*37)%80)/80)+Math.sin(t+i)*9;c.save();c.translate(x,lerp(214,20,u));c.rotate(t*1.3+i);forma([[-4,0],[0,6],[4,0],[0,-6]],i%2?RO:BL,{w:.8});c.restore()}}
function mundoD(t){ // Talos: la isla gira bajo sus pies
 const R=330,ang_=t*.17,cy=-R+30;mar_(-520,520,8,t,.9);
 c.save();c.translate(0,cy);c.rotate(ang_);const P=[],r=rng(5);for(let i=0;i<90;i++){const a=i/90*6.283;P.push([Math.cos(a)*(R-3+r()*6),Math.sin(a)*(R-3+r()*6)])}forma(P,TI,{st:BA,w:2.4});
 for(let i=0;i<46;i++){const a=i/46*6.283,k=(i*7)%5;c.save();c.rotate(a);c.translate(0,R-1);if(k<2){raya([[0,0],[-1,9],[1,17]],2,BA);for(const s of[-1,1])forma([[0,15],[s*7,21],[s*3,30],[0,33]],k?'#6d7a3a':TO,{st:BA,w:1})}else if(k==2){forma([[-11,0],[11,0],[11,13],[-11,13]],BL,{recto:1,w:1.1});forma([[-14,13],[14,13],[0,22]],RO,{recto:1,w:1.1});}else if(k==3){monte(0,17,20,TJ,i,{w:1.3})}else{raya([[-8,0],[-8,6]],1.4,BA)}c.restore()}c.restore();
 const d=ang_*R/1.06,p=paso(d,42,10);
 // el gigante: bronce entero, sin casco de hombre; una roca en la mano y el clavo en el tobillo
 figura({x:-6,y:22,dir:-1,e:1.06,...p,inc:7,cab:4+Math.sin(t*.7)*3,ropa:'coraza',tela:NIK,borde:TO,bota:NIK,piel:OR,q:t*2,cara:{casco:NIK,barba:0,pelo:TO,contorno:LN},bF:[Math.sin(d/14)*22+8,20,'puno'],bB:[62+Math.sin(d/14)*2,74,'abierta'],enB:G=>piedra_(G[0]+7,G[1]+17,22,3)});
 // un barco pequeño que ya se va
 const bx=lerp(128,215,ss(0,9,t)),by=18+2*Math.sin(t*1.6);c.save();c.translate(bx,by);c.rotate(.04*Math.sin(t*1.3));forma([[-26,0],[-31,10],[-27,8],[20,7],[29,17],[27,3],[18,-3],[-20,-3]],TO,{st:BA,w:1.3});raya([[-2,6],[-2,40]],2,BA);forma([[-18,37],[14,37],[18,24],[13,12],[-17,12],[-13,24]],BL,{w:1.2});c.restore()}
function camI(t){const L=t<TK.flor?[[0,-6,96,2.35],[TK.flor,44,78,3.5]]:t<TK.talos?[[TK.flor,30,104,2.45],[TK.talos,22,100,3.15]]:[[TK.talos,-14,176,4.6],[TK.talos+3.4,-4,122,2.75],[TK.fin,0,116,2.4]];let i=1;while(i<L.length-1&&t>L[i][0])i++;const A=L[i-1],B=L[i],k=ss(0,1,(t-A[0])/(B[0]-A[0]));return[lerp(A[1],B[1],k),lerp(A[2],B[2],k),Math.exp(lerp(Math.log(A[3]),Math.log(B[3]),k))]}
function cuadroM(g,W,H,t,isl){let[X,Y,s]=(isl?camI:camM)(t);s*=H/680;c=g;const gol=isl?-1:t-TW.rompe;let sx=0,sy=0;if(gol>0){const a=Math.max(0,1-gol/.5)*15;sx=Math.sin(gol*95)*a;sy=Math.cos(gol*80)*a*.7}
 g.setTransform(1,0,0,1,0,0);g.fillStyle=NG;g.fillRect(0,0,W,H);g.setTransform(s,0,0,-s,W/2-X*s+sx,H/2+Y*s+sy);const a=X-W/2/s-20,b=X+W/2/s+20;
 if(!isl)mundoA(t);else if(t<TK.flor)mundoB(t);else if(t<TK.talos)mundoC(t-TK.flor);else mundoD(t-TK.talos);
 g.fillStyle=NG;g.fillRect(a,238,b-a,240);g.fillRect(a,-250,b-a,249);cenefas(a,b);
 if(gol>-.5&&!isl){const k=ss(TW.rompe-.45,TW.rompe+.5,t);for(const[x,y,z]of[[X-60,150,1.5],[X+90,90,1.2],[X+10,190,1.1]])grietas(x,y,k*1.9,0)}
 g.save();g.scale(1,-1);const T=300;for(let x=Math.floor(a/T)*T;x<b;x+=T){g.drawImage(tex,x,-335,T,T);g.drawImage(tex,x,-35,T,T)}g.restore();g.setTransform(1,0,0,1,0,0);
 const f=.80+.10*Math.sin(t*7.3)+.07*Math.sin(t*12.1+1)+.05*Math.sin(t*19);let l=g.createRadialGradient(W*.46,H*1.05,H*.1,W*.5,H*.62,W*.70);l.addColorStop(0,`rgba(255,196,120,${.20*f})`);l.addColorStop(.45,'rgba(60,20,8,.08)');l.addColorStop(1,`rgba(4,2,2,${.88-.12*f})`);g.fillStyle=l;g.fillRect(0,0,W,H);
 g.globalCompositeOperation='screen';l=g.createLinearGradient(W*.20,0,W*.42,0);l.addColorStop(0,'rgba(255,200,150,0)');l.addColorStop(.5,`rgba(255,205,160,${.10*f})`);l.addColorStop(1,'rgba(255,200,150,0)');g.fillStyle=l;g.fillRect(0,0,W,H);g.globalCompositeOperation='overlay';g.fillStyle=g.createPattern(capa,'repeat');g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
 let ne=isl?Math.max(...[0,TK.flor,TK.talos].map(z=>1-cl(Math.abs(t-z)/.28))):1-ss(0,1.2,t);if(ne>0){g.fillStyle=`rgba(0,0,0,${ne})`;g.fillRect(0,0,W,H)}}
