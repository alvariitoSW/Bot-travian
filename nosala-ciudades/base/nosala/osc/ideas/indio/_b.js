const PU=[],puente=(V,l)=>{const q=V.Q.find(q=>q[2]>=l);if(!q)return;const h=q[3]+.35,tp=s=>lp(F.nivel(q[0]-s*q[5]*h,q[1]+s*q[4]*h)+.15,q.y+.55,F.baja(q,s)),y=max(tp(1),tp(-1))+.10,L=h*2,g=L>8,n=g?'puente10':'puente6',e=L/(g?10.4:6);pie(n,q[0],y,q[1],Math.atan2(-q[5],q[4]),{e:+cl(e,.7,1.12).toFixed(3)});PU.push([q[0],q[1],V.k,L,y])};
{const M=F.VENAS[0];for(const l of[37,60,88,122,158,192])puente(M,l);for(const V of F.VENAS)if(!V.borde&&V!==M){puente(V,V.l*az(.40,.5));if(V.l>70)puente(V,V.l*az(.8,.86))}else if(V.borde)for(const f of[.12,.27,.45,.62,.8])puente(V,V.l*f)}
// ── 4. EL MURO DEL OJO, con sus cinco caños de cabeza de elefante; y el depósito ──
{const[ox,oz]=F.xz(F.MURO.u,F.eje(0)),an=Math.atan2(F.d[0],F.d[1]),f=suelto(ox,F.MURO.y0,oz,an);pie('ojo',ox,F.MURO.y0,oz,an,{co:[1.02,.95,.86]});
 const W0=F.VENAS[0].Q[0].y-F.MURO.y0,yb=2.74,yp=1.0;
 for(let k=-2;k<=2;k++){const x=k*2.35;pie('elefante',...f(x,3.45,1.6),an,{s:(k+2)*.2,co:[1.38,1.32,1.24]});const G=gira(f,x,3.36,0),s=az2(k+9,5);cae(G,-.115,.115,2.40,yp,0,.42,{esp:.95,ro:.7,ab:.8});pan(G,1,8,(a,k)=>[0,2.40-(2.40-yp)*k*k+(a-.5)*.20*(1-k),.42*k+(a-.5)*.24*(.3+k)],(a,k)=>[a*.23,a,k,1,.23,1.4,s,0])}
 // el pilón: tres gradas que bajan al canal
 for(let i=0;i<4;i++)caja(i?losa:clara,f,-7-i*.55,7+i*.55,-3,yp-.55-i*.42+(i?0:.0),1.1,5.2+i*.5,{e:1.1,q:'s'});for(const s of[-1,1])caja(clara,f,s*6.7-.32,s*6.7+.32,yp-.6,yp+.32,1.1,5.5,{e:1});for(const[a,b]of[[-6.4,-2.2],[2.2,6.4]])caja(clara,f,a,b,yp-.6,yp+.30,4.85,5.4,{e:1});
 agua(f(-6.4,yp,1.2),f(6.4,yp,1.2),f(6.4,yp,4.95),f(-6.4,yp,4.95),0,3.7,0,.3);
 for(const[a,b]of[[-1.7,-.75],[-.45,.5],[.8,1.75]]){cae(f,a,b,yp+.02,yp-.52,5.22,.22,{esp:.7,ro:0});cae(f,a-.05,b+.05,yp-.52,yp-.95,5.74,.20,{esp:.7,ro:0});cae(f,a-.1,b+.1,yp-.94,W0,6.24,.45,{esp:1.2})}
/*DEPOSITO*/ for(const[n,du,v,e]of[['pipal',3,29,.95],['palmira',-6,29,1],['palmira',-3,-29,1.05],['palmira',2,-26.5,.8],['datilera',5,25,1],['palmira',-13,24,.9],['datilera',-10,-25,1],['pipal',-20,-19,.9],['palmira',-31,4,1.1],['palmira',-28,-9,.95]]){const q=F.xz(F.DEP.u+du,v);pie(n,q[0],F.alto(...q),q[1],az(6),{e})}}
