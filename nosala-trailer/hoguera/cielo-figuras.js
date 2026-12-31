// Las figuras, pintadas como en una vasija, encajadas en sus estrellas. pinta(ctx, figura, escala): el papel va centrado; x a la derecha = oeste, y arriba = norte.
const LI='#ffd39a',TI=a=>a>=.5?'#a8532a':a>=.38?'#8c4123':a>=.3?'#7a3820':'#4d2c2c'; // más claro lo que va delante; opaco, para que una pierna tape a la otra
export function pinta(c,f,k){const q=f.plano,P=a=>typeof a==='number'?q[a]:a;c.save();c.scale(k,-k);c.lineJoin=c.lineCap='round';
 const cur=(L,ce)=>{const p=L.map(P),n=p.length;c.moveTo(...p[0]);for(let i=0;i<(ce?n:n-1);i++){const a=p[(i-1+n)%n],b=p[i],d=p[(i+1)%n],e=p[(i+2)%n],A=!ce&&i===0?b:a,F=!ce&&i===n-2?d:e;c.bezierCurveTo(b[0]+(d[0]-A[0])/6,b[1]+(d[1]-A[1])/6,d[0]-(F[0]-b[0])/6,d[1]-(F[1]-b[1])/6,...d)}};
 const fin=(a=.34)=>{c.globalAlpha=1;c.fillStyle=TI(a);c.fill();c.strokeStyle=LI;c.lineWidth=.34;c.stroke()};
 const forma=(L,a)=>{c.beginPath();cur(L,1);c.closePath();fin(a)};
 // miembro: una línea con grosor en cada punto
 const miembro=(L,w,a)=>{const p=L.map(P),n=p.length,I=[],D=[];for(let i=0;i<n;i++){const u=p[Math.max(0,i-1)],v=p[Math.min(n-1,i+1)],l=Math.hypot(v[0]-u[0],v[1]-u[1])||1,x=-(v[1]-u[1])/l*w[i],y=(v[0]-u[0])/l*w[i];I.push([p[i][0]+x,p[i][1]+y]);D.unshift([p[i][0]-x,p[i][1]-y])}forma([...I,...D],a)};
 const raya=(L,w=.32,a=.8)=>{c.beginPath();cur(L);c.globalAlpha=a;c.strokeStyle=LI;c.lineWidth=w;c.stroke()};
 const cabeza=(x,y,r,mira,pelo=1)=>{c.save();c.translate(x,y);c.rotate(mira);c.beginPath();c.moveTo(-.8*r,.2*r);c.bezierCurveTo(-.8*r,1.2*r,.7*r,1.2*r,.8*r,.35*r);c.lineTo(1.18*r,-.15*r);c.lineTo(.84*r,-.22*r);c.lineTo(.86*r,-.55*r);c.bezierCurveTo(.7*r,-1.05*r,.2*r,-1.*r,0,-.85*r);c.lineTo(-.55*r,-1.0*r);c.closePath();fin(.42);c.beginPath();c.arc(.42*r,.16*r,.1*r,0,7);c.globalAlpha=1;c.fillStyle=LI;c.fill();if(pelo)for(let i=0;i<5;i++){c.beginPath();c.arc(-.1*r,.1*r,(.98-i*.13)*r,.5,2.9);c.globalAlpha=.35;c.stroke()}c.restore()};
 const mitad=(a,b,t=.5)=>[P(a)[0]+(P(b)[0]-P(a)[0])*t,P(a)[1]+(P(b)[1]-P(a)[1])*t],mas=(a,x,y)=>[P(a)[0]+x,P(a)[1]+y];
 ({'El Arrodillado'(){// va cabeza abajo: así lo ponían los griegos
   miembro([mitad(0,2),1,10,mas(11,1,1),mas(12,1.5,2)],[3.6,3.2,2.2,1.5,1.2]);miembro([mas(2,0,0),mas(3,-1,0),mas(8,-1,2),mas(8,2,8),9],[3.4,3.2,2.6,2,1.4]);
   miembro([mas(5,-1,-1),mas(14,-1,-2),mas(13,-2,-1),16,15],[2.4,2.1,1.9,1.4,1]);miembro([mas(4,1,0),mas(7,2,1),mas(7,7,4)],[2.5,2,1.3]);
   forma([mas(4,2.4,.6),mas(4,-3,-4),mas(5,5,-5),mas(5,-2.4,-1),mas(2,-3,1),mas(2,0,5),mas(0,1,5),mas(0,3,0)],.4);raya([mas(4,-2,2),mas(5,7,3),mas(5,1,2)]);raya([mitad(4,5),mitad(0,2)]);
   miembro([mas(7,7,2),mas(7,8,9),mas(7,9,18)],[.8,1.8,2.9],.3);for(let i=0;i<5;i++)raya([mas(7,7.4+(i%2)*1.4,8+i*2),mas(7,8+(i%2)*1.4,8.8+i*2)],.5);
   cabeza(P(6)[0]+1,P(6)[1]+8,5.4,Math.PI-.15);forma([15,mas(15,-5,-4),mas(15,-7,-13),mas(15,-2,-17),mas(16,1,-9),mas(16,2,-2)],.22);raya([mas(15,-3,-5),mas(15,-3,-13)],.3,.5)},
  'Perseo'(){forma([[5,11],[-1,9],[-9,3],[-19,9],[-26,5],[-21,16],[-10,16],[1,14]],.22);for(const i of[0,1,2])raya([[2-i,12],[-9-i*2,9+i*2],[-21,8+i*3]],.28,.5);
   miembro([[-3,5],[-13,2.4],[-17,-7],[-25,-9]],[3.2,2.8,1.9,1.1],.34);miembro([[5,10.4],[-4,14],[-9.4,11.6],[-13,20]],[2.1,1.9,1.6,1.1],.34);
   miembro([mas(3,1,1.6),mas(12,-1,1),mas(4,-1,0),6,7,mas(15,1.4,-2)],[3.3,3.1,2.4,1.8,1.3,1]);miembro([mas(0,3,3),mas(11,3.6,2),mas(5,1,3.4)],[2.1,1.7,1.1]);
   forma([[7.6,12.4],[7,5],[2,0],[-4,1],[-6.6,5.4],[-1,11],[3.4,13.4]],.4);raya([[5.6,10.6],[1,5],[-3,3.4]]);raya([[-5.4,6.6],[-1.4,2.6],[1.6,.4]],.6);
   raya([[-12,17],[-14.6,24]],1);forma([[-15.6,23],[-17,30],[-13,37],[-5,39],[-12,34.6],[-13.4,30],[-10,32],[-8.4,28],[-12.4,28],[-13.4,23.4]],.5);
   cabeza(9,16.6,4.4,-.12,0);forma([[4.9,16],[5,20],[9,22.6],[13.2,21],[15.4,18.4],[13,18.4],[9,18.6]],.5);for(const i of[0,1,2])forma([[7-i*.6,20.6],[3-i*1.6,25.6-i*2],[-1-i*1.2,26-i*3],[2-i,22-i*1.6]],.5);
   {const[x,y]=P(5);for(let i=0;i<11;i++){const a=-.55+i*.424,r=3.4;raya([[x+Math.cos(a)*r,y-2.6+Math.sin(a)*r],[x+Math.cos(a+.3)*(r+1.8),y-2.6+Math.sin(a+.3)*(r+1.8)],[x+Math.cos(a-.05)*(r+3.4),y-2.6+Math.sin(a-.05)*(r+3.4)]],.55)}c.beginPath();c.arc(x,y-2.6,3.8,0,7);fin(.5);for(const s of[-1.4,1.4]){c.beginPath();c.arc(x+s,y-1.9,.62,0,7);c.fillStyle=LI;c.globalAlpha=1;c.fill()}raya([[x-1.7,y-4.3],[x,y-5],[x+1.7,y-4.3]],.6)}
   for(const[x,y]of[[-10.4,-21],[-24,-8]])for(const i of[0,1])forma([[x+1,y+1],[x-3-i,y+5-i*2],[x-8,y+6-i*3],[x-4,y+2-i]],.5)},
  'Orión'(){miembro([mas(6,-2,-1),mitad(5,3,.35),mitad(5,3,.72),mas(3,0,-3)],[3.4,3.1,2.1,1.4]);miembro([mas(6,1,-2),mitad(6,2,.45),mitad(6,2,.75),mas(2,1,-1.4)],[3.2,2.8,2,1.3]);
   miembro([mas(0,0,0),mas(8,-1.6,-1),mitad(9,10),mas(11,0,-6)],[2.4,1.9,1.5,1.1]);miembro([mas(1,0,0),mas(1,7,-1.5),mas(12,-1.2,0)],[2.3,1.7,1.1]);
   forma([mas(0,-1.6,.8),mas(7,-1,-5.4),mas(1,1.4,1.2),mas(1,-.6,-4),mas(6,1.6,-.6),mas(4,-2,-1),mas(0,.4,-6)],.4);forma([mas(4,-2.4,.6),mas(6,2.4,.8),mas(6,3.4,-6),mas(4,-3.6,-7)],.3);for(let i=0;i<5;i++)raya([mas(4,-1.6+i*1.5,-1.4+i*.5),mas(4,-2.6+i*1.9,-6.6+i*.3)],.3,.5);raya([mas(4,-2,-.4),5,mas(6,2,.4)],.9);
   miembro([mas(5,-.6,-2),16,mas(16,.2,-3)],[.7,.8,.2],.5);cabeza(P(7)[0]-.6,P(7)[1]+1.4,3.9,-.1);miembro([mas(11,-2,-9),mas(11,0,-2),mas(11,2,6)],[.7,1.5,2.3],.3);
   forma([mas(14,.2,4),mas(14,2.6,0),mas(12,2.6,-2),mas(13,3,-4),mas(15,1,-6),mas(15,-2,-3),mas(13,-2.4,0),mas(12,-1.6,1)],.24)},
  'Argo'(){const y0=0;forma([[37,34],[34,24],[34,14],[20,9],[0,6],[-20,5],[-32,8],[-38,14],[-37,4],[-42,1],[-34,-3],[-24,-8],[-3,-12],[20,-10],[33,-2],[40,12],[42,26],[40,36]],.36);raya([[34,14],[20,9],[0,6],[-20,5],[-32,8]],.5);raya([[38,8],[20,1],[0,-2],[-22,-1],[-34,1]],.4);for(let i=0;i<11;i++)raya([[24-i*4.6,2-i*.22],[24-i*4.6,3.4-i*.22]],1.1,.7);
   for(let i=0;i<11;i++)raya([[24-i*4.6,0-i*.2],[29-i*4.6,-21-i*.6]],.42,.55);raya([[31,12],[30,-4],0],.9);miembro([mas(0,1.2,8),mas(0,.6,2),mas(0,0,-5)],[.4,1.6,1],.5);
   miembro([[1,6],[-1,30],[-2,50]],[.7,.6,.4],.5);forma([[-20,46],[-2,49],[17,46],[19.5,32],[17,20],[0,22],[-16,18],[-23,32]],.24);for(let i=1;i<6;i++)raya([[-20+i*6.2,46.6],[-22+i*6.8,33],[-16+i*5.6,20]],.28,.4);raya([[-22,46],[-2,50],[19,46]],.8);for(const x of[37,40,42])raya([[37+(x-37)*.6,34],[x-1,41],[x-6,46],[x-11,44]],.7);
   {c.beginPath();c.arc(-31,2.6,1.5,0,7);c.globalAlpha=1;c.strokeStyle=LI;c.lineWidth=.4;c.stroke();c.beginPath();c.arc(-31,2.6,.6,0,7);c.fillStyle=LI;c.fill()}},
  'El Serpentario'(){const S=[21,mas(14,3,2),13,mas(15,2,0),12,mas(16,1,0),17,4,mitad(4,5),mas(5,-3,-1),mitad(5,6),6,20,mas(18,16,-9),18,mitad(18,19),19];
   miembro([[-7,-19],mas(6,-2,-4),11,mas(8,-1,2)],[4,3.4,2.4,1.5]);miembro([[2,-16],mas(5,3,-9),mas(5,-1,-20),mas(5,4,-29)],[4,3.3,2.2,1.4]);
   miembro([mas(2,1,-1),9,mas(3,0,1)],[2.8,2.2,1.4]);miembro([mas(1,-1,-1),mas(10,-2,-6),7],[2.8,2.2,1.4]);
   forma([mas(1,-1.4,1.4),[-15,9.5],mas(2,2,.6),[-4,3],[4,-12],[2,-20],[-6,-23],[-12,-16],[-20,-6]],.4);raya([mas(1,4,1),[-13,2],mas(2,0,-7)]);raya([[-14,3],[-5,-14]]);raya([mas(0,8,-10),mitad(5,6)]);cabeza(P(0)[0]+2.6,P(0)[1]+1.4,5.4,.05);raya([mas(0,-1,-3.4),mas(0,2,-7),mas(0,6,-6)],.6);
   miembro(S,S.map((_,i)=>i===0?1.5:Math.max(.4,2-i*.08)),.5);const s=S.map(P);for(let i=1;i<s.length-1;i++)for(const t of[0,.33,.66]){const a=s[i],b=s[i+1];c.beginPath();c.arc(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.42,0,7);c.globalAlpha=.7;c.fillStyle=LI;c.fill()}{const[x,y]=P(21);c.beginPath();c.ellipse(x+1,y+1,3,2,.6,0,7);fin(.6);raya([[x+3.4,y+2.6],[x+6,y+4.4]],.4)}}})[f.n]();
 c.restore()}
