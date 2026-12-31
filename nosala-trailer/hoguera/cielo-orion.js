// Orión, el gigante ciego, en movimiento: figura de vasija que cambia de postura con el cuento (Apolodoro 1.4.3). Hombros y cinturón no se mueven nunca de sus estrellas.
// const o=orion(plano); o.ve('caza'|'duerme'|…); o.paso(dt); o.pinta(ctx,escala)   // el papel, centrado; x a la derecha = oeste, y arriba = norte
const mz=(a,b,t)=>a+(b-a)*t,L2=(a,b,t)=>[mz(a[0],b[0],t),mz(a[1],b[1],t)];
export const PASOS=['caza','duerme','cegado','ciego','sube','anda','sol','quieto'];
export function orion(q){
 const S1=q[0],S2=q[1],C1=q[4],C2=q[6],CM=q[5];
 // cada postura: brazos [codo,mano], cabeza [x,y,giro,lado], números 0..1 de lo que aparece
 const B={bi:[[-12.8,11.4],[-12.4,21]],bd:[[10.4,1.4],[18,1]],ca:[1,11.6,0,1],ojo:1,maza:1,piel:1,chico:0,trepa:0,anda:0,sol:0,mar:0,copa:0,venda:0,silla:0,fragua:0,pi:[-13.5,-31.6],pd:[5,-32]};
 const P={caza:B,
  duerme:{...B,bi:[[-13,-1.5],[-3,-10]],bd:[[8.6,-5],[14,-14.5]],ca:[2.6,9.2,-.9,1],ojo:0,maza:0,piel:0,copa:1,silla:1,pi:[5,-32],pd:[10,-32]},
  cegado:{...B,bi:[[-14.6,4],[-4.2,12.4]],bd:[[10.5,2.5],[4.6,10.6]],ca:[.6,12.4,.5,1],ojo:0,maza:0,piel:0,venda:1,silla:1,pi:[4,-32],pd:[11,-32]},
  ciego:{...B,bi:[[-17,6.5],[-26,8.5]],bd:[[-9,-4.5],[-23.5,-2.5]],ca:[-4.2,12.2,.10,-1],ojo:0,maza:0,piel:0,anda:.5,venda:1,fragua:1},
  sube:{...B,bi:[[-14,0],[-16,-8]],bd:[[8.5,-1],[4.5,6.5]],ca:[-5.4,12,-.12,-1],ojo:0,maza:0,piel:0,chico:1,trepa:1,venda:1,fragua:.6},
  anda:{...B,bi:[[-14.5,1],[-19.5,-6]],bd:[[8.8,-2],[3.2,5]],ca:[-5.4,12.4,.04,-1],ojo:0,maza:0,piel:0,chico:1,trepa:1,anda:1,mar:1,venda:1},
  sol:{...B,bi:[[-16.5,3.6],[-24,10]],bd:[[8.8,-2],[3.2,5]],ca:[-5.4,12.8,.26,-1],ojo:1,maza:0,piel:0,chico:1,trepa:1,mar:.6,sol:1},
  quieto:{...B,bi:[[-14.5,0],[-17,-8]],bd:[[8.8,-2],[3.2,5]],ca:[-5.4,12.6,.14,-1],ojo:1,maza:0,piel:0,chico:1,trepa:1,sol:1,mar:.4}};
 const cop=o=>JSON.parse(JSON.stringify(o)),A=cop(B);let des=P.caza,fase=0,t=0,lado=1,giro=1;
 const hacia=(a,b,k,r)=>{for(const n in b)if(Array.isArray(b[n]))hacia(a[n],b[n],k,r);else a[n]+=(b[n]-a[n])*k};
 const O={A,ve(p){des=P[typeof p==='number'?PASOS[p]:p]},
 paso(dt){t+=dt;{const tr=A.trepa;hacia(A,des,1-Math.exp(-dt*1.7));A.trepa=des.trepa?(A.chico>.75?Math.min(1,tr+dt*.55):tr):0};A.ca[3]=des.ca[3];lado+=(des.ca[3]-lado)*(1-Math.exp(-dt*4));fase+=dt*1.9*A.anda;O.luz=A.sol},
 pinta(c,k){const TB=['#3e2323','#6b3520','#8c4123','#a8532a','#c46a34'],so=A.sol,LI=so>.02?`rgb(255,${Math.round(211+so*22)},${Math.round(154+so*30)})`:'#ffd39a';
  const ti=n=>{if(so<.02)return TB[n];const h=TB[n],v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),g=[[96,48,24],[140,72,28],[182,96,34],[216,124,42],[238,160,66]][n];return`rgb(${v.map((x,i)=>Math.round(mz(x,g[i],so))).join()})`};
  c.save();c.scale(k,-k);c.lineJoin=c.lineCap='round';
  const cur=(p,ce)=>{const n=p.length;c.moveTo(...p[0]);for(let i=0;i<(ce?n:n-1);i++){const a=p[(i-1+n)%n],b=p[i],d=p[(i+1)%n],e=p[(i+2)%n],X=!ce&&i===0?b:a,F=!ce&&i===n-2?d:e;c.bezierCurveTo(b[0]+(d[0]-X[0])/6,b[1]+(d[1]-X[1])/6,d[0]-(F[0]-b[0])/6,d[1]-(F[1]-b[1])/6,...d)}};
  const fin=(n,al=1)=>{c.globalAlpha=al;c.fillStyle=ti(n);c.fill();c.strokeStyle=LI;c.lineWidth=.34;c.stroke()};
  const forma=(p,n,al=1)=>{c.beginPath();cur(p,1);c.closePath();fin(n,al)},raya=(p,w=.32,al=.8)=>{c.beginPath();cur(p);c.globalAlpha=al;c.strokeStyle=LI;c.lineWidth=w;c.stroke()};
  const miembro=(p,w,n,al=1)=>{const m=p.length,I=[],D=[];for(let i=0;i<m;i++){const u=p[Math.max(0,i-1)],v=p[Math.min(m-1,i+1)],l=Math.hypot(v[0]-u[0],v[1]-u[1])||1,x=-(v[1]-u[1])/l*w[i],y=(v[0]-u[0])/l*w[i];I.push([p[i][0]+x,p[i][1]+y]);D.unshift([p[i][0]-x,p[i][1]-y])}forma([...I,...D],n,al)};
  const mas=(p,x,y)=>[p[0]+x,p[1]+y];
  // rodilla: dobla hacia donde anda
  const rod=(h,f,a,b,s)=>{let dx=f[0]-h[0],dy=f[1]-h[1],d=Math.min(a+b-.05,Math.hypot(dx,dy)),l=Math.hypot(dx,dy)||1,m=(a*a-b*b+d*d)/(2*d),z=Math.sqrt(Math.max(0,a*a-m*m));dx/=l;dy/=l;return[h[0]+dx*m+s*dy*z,h[1]+dy*m-s*dx*z]};
  const w=A.anda,sua=x=>x*x*(3-2*x),pie=(fa,b)=>{const f=((fa%1)+1)%1,ap=.6,x=f<ap?mz(-13,12,f/ap):mz(12,-13,sua((f-ap)/(1-ap))),y=f<ap?0:Math.sin((f-ap)/(1-ap)*Math.PI)*5;return[mz(b[0],-5+x,w),mz(b[1],-32+y,w)]};
  const H1=mas(C1,.2,-2.2),H2=mas(C2,-.4,-2.4),F1=pie(fase*.5,A.pi),F2=pie(fase*.5+.5,A.pd),an=lado,K1=rod(H1,F1,11.6,11.8,an>0?mz(-.7,-1,A.silla):1),K2=rod(H2,F2,11.8,12,an>0?mz(-.5,-1,A.silla):1),pt=an>0?1:-1;
  const pierna=(h,r,f,n)=>{miembro([h,L2(h,r,.55),r,L2(r,f,.5),mas(f,0,1.2)],[3.3,3.1,2.2,2.3,1.1],n);forma([mas(f,-1.1*pt,1.8),mas(f,1*pt,1.9),mas(f,3.8*pt,.3),mas(f,4*pt,-.6),mas(f,-1.3*pt,-.6)],n);raya([L2(r,f,.2),L2(r,f,.7)],.26,.45)};
  // el sol, saliendo por el este
  if(so>.01){const x=-27,y=-34+so*8;for(let i=0;i<17;i++){const a=i/16*Math.PI,r0=7,r1=r0+so*(i%2?5:8.5)+.5*Math.sin(t*2+i);c.beginPath();c.moveTo(x+Math.cos(a-.05)*r0,y+Math.sin(a-.05)*r0);c.lineTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1);c.lineTo(x+Math.cos(a+.05)*r0,y+Math.sin(a+.05)*r0);c.closePath();c.globalAlpha=so;c.fillStyle='#ffc457';c.fill()}c.beginPath();c.arc(x,y,6,0,7);c.globalAlpha=so;c.fillStyle='#ffd77c';c.fill();c.strokeStyle='#fff1c9';c.lineWidth=.4;c.stroke();c.beginPath();c.arc(x,y,4.6,0,7);c.globalAlpha=so*.5;c.stroke();c.clearRect(-46,-60,40,60-35.4)}
  // brazo de atrás (hombro oeste)
  const u_=sua(A.trepa),bx=mz(17,3.4,u_)+4*Math.sin(u_*Math.PI),by=mz(-20.5,11.6,u_)+w*u_*.5*Math.sin(fase*Math.PI*2);const atras=()=>{let[e,h]=A.bd;if(A.chico>.02){const v=A.chico*(1-sua(Math.max(0,A.trepa-.75)*4));h=L2(h,[bx-1.6,by+3],v);const m=L2(S2,h,.5),l=Math.hypot(h[0]-S2[0],h[1]-S2[1]),z=Math.max(0,7-l*.36);e=L2(e,[m[0]+z,m[1]-z*.6],v)}miembro([S2,L2(S2,e,.55),e,h],[2.3,2.1,1.6,1.05],2);forma([mas(h,-1,-.8),mas(h,-.6,1.2),mas(h,1.2,1),mas(h,1.1,-1)],2)};
  if(A.piel>.02){const p=q,al=A.piel;c.save();forma([mas(p[14],.2,4),mas(p[14],2.6,0),mas(p[12],2.6,-2),mas(p[13],3,-4),mas(p[15],1,-6),mas(p[15],-2,-3),mas(p[13],-2.4,0),mas(p[12],-1.6,1)],1,al);c.restore()}
  const muchacho=()=>{if(A.chico<.02)return;const u=sua(Math.max(0,A.trepa-.6)/.4),al=Math.min(1,A.chico*1.4),x0=bx,y0=by,n=3;for(const s of[-1,1])if(u<.98)miembro([[x0,y0],[x0-.6+s*mz(.9,2.2,u_),y0-5.4],[x0+s*mz(1.2,2,u_),y0-10.6]],[1.6,1.25,.8],n,al*(1-u));const h=[x0,y0],pe=[x0+mz(-2.2,.4,u),y0+7.4],cz=[pe[0]+mz(-1.6,-.4,u),pe[1]+4.3];
   if(u>.02)miembro([h,[x0-4.6,y0-.6],[x0-6.2,y0-6.6]],[1.7,1.35,.7],n,al*u);
   miembro([h,L2(h,pe,.5),pe],[1.9,1.75,1.9],n,al);const ma=[mz(x0-5.5,-8.6,u),mz(y0+5.5,23.6,u)+.4*Math.sin(t*1.3)*u],co=L2(pe,ma,.5);miembro([pe,mas(co,0,mz(-1,.5,u)),ma],[1.15,.95,.6],n,al);if(u>.5)raya([ma,mas(ma,-2,.25)],.5,al);
   miembro([mas(pe,.3,-.4),[pe[0]+mz(-3,-2.4,u),pe[1]-4],[mz(x0-5,-3.2,u),mz(y0+2.5,15.8,u)]],[1.05,.9,.6],n,al);cabeza(cz[0],cz[1],2.7,.05,-1,1,al,3);for(let i=0;i<4;i++){c.beginPath();c.arc(cz[0]+1.6-i*.9,cz[1]+1.7+(i%2)*.7,.9,0,7);fin(1,al)}};
  const cabeza=(x,y,r,mira,la,ojo,al=1,n=3,barba=0)=>{c.save();c.translate(x,y);c.scale(la||.01,1);c.rotate(mira);if(barba){c.beginPath();c.moveTo(.75*r,-.45*r);c.bezierCurveTo(1.1*r,-1.2*r,.7*r,-1.9*r,.35*r,-1.75*r);c.bezierCurveTo(-.1*r,-1.5*r,-.3*r,-1*r,-.35*r,-.6*r);c.closePath();fin(1,al)}
   c.beginPath();c.moveTo(-.8*r,.2*r);c.bezierCurveTo(-.8*r,1.2*r,.7*r,1.2*r,.8*r,.35*r);c.lineTo(1.18*r,-.15*r);c.lineTo(.84*r,-.22*r);c.lineTo(.86*r,-.55*r);c.bezierCurveTo(.7*r,-1.05*r,.2*r,-1.*r,0,-.85*r);c.lineTo(-.55*r,-1.0*r);c.closePath();fin(n,al);
   if(ojo>.5){c.beginPath();c.ellipse(.42*r,.14*r,.2*r,.12*r*Math.min(1,(ojo-.5)*2.4),0,0,7);c.globalAlpha=al;c.fillStyle=LI;c.fill();c.beginPath();c.arc(.46*r,.14*r,.07*r,0,7);c.fillStyle='#2a1512';c.fill()}else{c.beginPath();c.moveTo(.22*r,.18*r);c.quadraticCurveTo(.42*r,.02*r,.66*r,.16*r);c.globalAlpha=al;c.strokeStyle=LI;c.lineWidth=.3;c.stroke()}
   if(barba)for(let i=0;i<5;i++){c.beginPath();c.arc(-.1*r,.1*r,(.98-i*.13)*r,.5,2.9);c.globalAlpha=.35*al;c.strokeStyle=LI;c.lineWidth=.3;c.stroke()}
   if(barba&&A.venda>.05){/* las dos gotas: lo que le hicieron */for(const d of[0,.22]){c.beginPath();c.moveTo((.36+d)*r,.02*r);c.lineTo((.38+d)*r,-(.22+d*.6)*r);c.globalAlpha=A.venda*al;c.strokeStyle='#e0603a';c.lineWidth=.42;c.stroke()}}c.restore()};
  const lejos=an<0?[H2,K2,F2]:[H1,K1,F1],cerca=an<0?[H1,K1,F1]:[H2,K2,F2];
  if(A.silla>.02){const y=-16;forma([[-14,y],[-13,y-2.4],[-11,y-9],[-13,-32],[-10,-32],[-7.4,y-6],[-2,y-3],[2,y-6],[4,-32],[7,-32],[5.6,y-9],[6,y-2.4],[7,y]],1,A.silla);raya([[-12,y-2.6],[-3,y-3],[5,y-2.6]],.3,.6*A.silla)}
  if(A.fragua>.02){const x=-31,a=A.fragua;forma([[x-5,-23],[x+5,-23],[x+4,-25.4],[x+3.4,-30],[x+5,-32.6],[x-5,-32.6],[x-3.4,-30],[x-4,-25.4]],1,a);for(let i=0;i<3;i++){const h=[7,11,6][i]+1.4*Math.sin(t*7+i*2),q=x-2.8+i*2.8;forma([[q-1.7,-22.8],[q-1.5,-22.8+h*.4],[q+.5*Math.sin(t*5+i),-22.8+h],[q+1.5,-22.8+h*.35],[q+1.7,-22.8]],4,a)}for(let i=0;i<5;i++){const f=(t*.7+i*.2)%1;c.beginPath();c.arc(x+Math.sin(i*9)*5*f,-15+f*13,.35,0,7);c.globalAlpha=a*(1-f);c.fillStyle='#ffb45e';c.fill()}}
  if(an<0)atras();pierna(...lejos,1);pierna(...cerca,2);
  forma([mas(S1,-1.6,.8),mas(q[7],-1,-5.4),mas(S2,1.4,1.2),mas(S2,-.6,-4),mas(C2,1.6,-.6),mas(C1,-2,-1),mas(S1,.4,-6)],3);raya([mas(S1,1.6,-3),[-3.5,-1],mas(S2,-1.6,-3)],.3,.5);raya([[-3.4,.5],[-4.2,-7]],.26,.45);
  {const v=.9*Math.sin(fase*Math.PI*2)*w;forma([mas(C1,-2.4,.6),mas(C2,2.4,.8),mas(C2,3.4+v,-5.4),mas(CM,v,-6.6),mas(C1,-3.4+v,-5.8)],1);for(let i=0;i<5;i++)raya([mas(C1,-1.4+i*1.5,-1.4+i*.5),mas(C1,-2.4+v+i*1.8,-5.4+i*.3)],.3,.5)}raya([mas(C1,-2,-.4),CM,mas(C2,2,.4)],.9);
  if(an>=0)atras();muchacho();
  cabeza(...A.ca.slice(0,2),4,A.ca[2]+.03*Math.sin(t*.9),lado,A.ojo,1,3,1);
  {const[e,h]=A.bi,ti_=des===P.ciego?Math.sin(t*1.6)*1.8:0,m=mas(h,0,ti_);miembro([S1,L2(S1,e,.5),mas(e,0,ti_*.3),m],[2.5,2.2,1.7,1.1],3);
   if(A.maza>.02)miembro([mas(q[11],-10.6,-13),mas(q[11],-5,-6),mas(q[11],2,6)].map((p,i)=>i?p:mas(m,-.6,-1.6)),[.7,1.5,2.3],1,A.maza);const s=m[0]<e[0]-3?-1:1;if(s<0){forma([mas(m,.9,-1),mas(m,.7,1.1),mas(m,-1.4,1.3),mas(m,-3.4,.7),mas(m,-1.4,-.4)],3);raya([mas(m,-.8,.5),mas(m,-3.2,.5)],.24,.6)}else forma([mas(m,-1,-1),mas(m,-1,1),mas(m,1,1.2),mas(m,1.2,-.9)],3)}
  if(A.copa>.02){const x=20,y=-31.4+(1-A.copa)*5;forma([[x-3.6,y+3.4],[x-2.6,y+1],[x-.6,y],[x-.5,y-1.6],[x+1.7,y-1.6],[x+1.8,y],[x+3.6,y+1],[x+4.6,y+3.4]],3,A.copa);raya([[x-3.6,y+2.8],[x-6,y+3],[x-3.2,y+1.2]],.5,A.copa);raya([[x+4.6,y+2.8],[x+7,y+3],[x+4.2,y+1.2]],.5,A.copa)}
  if(A.mar>.02)for(let f=0;f<2;f++)for(let i=-1;i<9;i++){const x=-37+i*9.4+((fase*8*(f?.7:1)+f*4.7)%9.4),y=-35.2-f*3.2;if(x<-39||x>39)continue;const o=A.mar*Math.min(1,(39-Math.abs(x))/7)*(f?.6:1);raya([[x-5,y-1.6],[x-1.6,y-.6],[x+.6,y+1.6],[x+2.8,y+1.4],[x+3.2,y-.2],[x+1.9,y-.7],[x+1.5,y+.2]],.55,o)}
  c.restore()}};return O}
