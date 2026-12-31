// DÓNDE VA CADA PIEZA. Ejes del monte: u hacia la peña, v a la izquierda de quien mira la ciudad desde ella
import * as F from './forma.js';import {P as PL} from './planta.json.js';import {crudo} from '../../../nosala-isla.js';import * as M from './mallas.js';
const {hypot:H,abs,min,max,PI,sin,cos,atan2,round,floor}=Math,{xz,uv,ss,lp,cl,ru2}=F,{semilla,rn,az,pr,elige}=M;
export const S=(u,v)=>{const[x,z]=xz(u,v);return F.suelo(x,z,crudo(x,z))},S0=(u,v)=>{const[x,z]=xz(u,v);return F.suelo(x,z,crudo(x,z),1)};
export const L=[];
/** n en (u,v), mirando hacia (du,dv); o: y absoluto, dy, e, vx, vz, t color */
export const P=(n,u,v,du=1,dv=0,o={})=>{const[x,z]=xz(u,v),w=[du*F.A[0]+dv*F.B[0],du*F.A[1]+dv*F.B[1]],q={n,x,z,y:(o.y??S(u,v))+(o.dy||0),g:atan2(w[0],w[1]),e:o.e||1,ey:o.ey||1,vx:o.vx||0,vz:o.vz||0,t:o.t||[.5,.42,.33],s:rn(),k:o.k||0};L.push(q);return q};
// el color de cada barrio: solo en lo que queda de enlucido
export const BARRIO={Puerto:[[.64,.45,.20],[.60,.47,.27]],Tintoreros:[[.19,.30,.38],[.26,.35,.40]],Alfareros:[[.57,.315,.215],[.60,.40,.29]],Cima:[[.70,.65,.54],[.36,.43,.36]]};
const tinta=(b)=>{const q=BARRIO[b],r=rn(),c=r<.26?[.66,.60,.50]:q[r<.72?0:1],k=az(.9,1.1);return c.map(v=>v*k)};
const gi=(a)=>[cos(a),sin(a)];
// ── EL TAJO ── cinco siglos: el color es estuco viejo, el de los cuartos por dentro
export const SIGLO=[[.50,.29,.185],[.66,.46,.215],[.21,.33,.41],[.62,.40,.335],[.74,.69,.585]];
semilla(99);export const BO=(()=>{const L=[];for(let i=0;i<F.COR.length-1;i++){const a=F.COR[i],b=F.COR[i+1],n=round(H(b[0]-a[0],b[1]-a[1]));for(let k=0;k<n;k++)L.push([lp(a[0],b[0],k/n),lp(a[1],b[1],k/n)])}L.push(F.COR.at(-1));
 const Q=L.map((_,i)=>{let x=0,y=0,w=0;for(let k=-3;k<=3;k++){const q=L[cl(i+k,0,L.length-1)];x+=q[0];y+=q[1];w++}return[x/w,y/w]});return Q.map((p,i)=>{const a=Q[max(0,i-3)],b=Q[min(Q.length-1,i+3)],t=[b[0]-a[0],b[1]-a[1]],l=H(...t);return[p[0],p[1],-t[1]/l,t[0]/l]})})();export const LS=BO.length-1;
export const en=(s,z)=>{s=cl(s,0,LS-.001);const i=floor(s),t=s-i,a=BO[i],b=BO[i+1];return[lp(a[0],b[0],t)-lp(a[2],b[2],t)*z,lp(a[1],b[1],t)-lp(a[3],b[3],t)*z]};
const nor=s=>{const a=en(s,1),b=en(s,0);return[a[0]-b[0],a[1]-b[1]]};
const DES=[0,.45,.8,1,.6,0],ond=(s,i)=>i===0?0:DES[i]*lp(-2,2.6,ss(-22,26,BO[cl(round(s),0,LS)][1]))+.9*ru2(s*.05+3,i*7.3);const Y=[...PL.siglos.map(q=>q.y),PL.cima+.2];Y[0]=12.1;
export const RET=.95,yd=(s,i)=>Y[i]+ond(s,i);
for(let i=0;i<5;i++){let ant='';for(let s=2.8+((i%2)*1.6);s<LS-2;s+=5.75){const of=i*RET,p=en(s,-of),n=nor(s),tt=S0(...en(s,-of-2)),y0=yd(s,i),h0=yd(s,i+1)-y0,K=(tt-y0)/h0,c=i===2&&pr(.18)?[.56,.49,.40]:SIGLO[i],va=az(.88,1.1),t=c.map(q=>q*va);if(K<.12)continue;
  if(K<.62){P(elige(['sillar_alto','tabique_roto','esquina_rota','casa_rasa_b']),p[0],p[1],n[0],n[1],{y:y0,t});P('escombro_chico',...en(s,-of-1.7),...gi(az(6.3)),{y:y0,e:1});continue}
  const op=i===0?['tajo_portico','tajo_cuarto','tajo_lleno','tajo_portico','tajo_fachada']:i===4?['tajo_fachada','tajo_cuarto','tajo_portico','tajo_doble']:['tajo_cuarto','tajo_doble','tajo_cuarto','tajo_fachada','tajo_portico','tajo_lleno'];let m;do m=elige(op);while(m===ant&&pr(.85));ant=m;
  P(m,p[0],p[1],n[0],n[1],{y:y0,ey:h0/6.2,t});
  P('tajo_cornisa',...en(s,-of+.05),n[0],n[1],{y:yd(s,i+1)+.02});if(i===1&&tt>yd(s,2))P('tajo_quemado',...en(s,-of+.28),n[0],n[1],{y:yd(s,2)-1.72});
  if(pr(i?.16:.3))P('tabique_roto',...en(s+2.9,-of-.2),n[0],n[1],{y:y0,ey:.95})}}
// ── AL PIE DEL TAJO ── lo que se vino abajo
semilla(31);for(let s=6;s<LS-6;s+=az(4.5,8)){const q=en(s,az(1.6,3.4));if(H(q[0]-9,q[1])<8)continue;P(elige(['escombro','escombro','sillares_caidos','escombro_chico','tambor_suelto']),q[0],q[1],...gi(az(6.3)),{dy:-.08,e:az(.8,1.15)})}
for(const[u,v,g]of[[50,31,.4],[17,20,2],[2,12,1],[24,-20,-.6],[47,-27,2.2],[63,28,1]])P('escombro',u,v,...gi(g),{dy:-.1});
// ── LA PLAZA ──
semilla(5);const pa=.10;for(let a=-6;a<=5;a++)for(let b=-5;b<=5;b++){const u=33+(a+.5)*4*cos(pa)-(b*4)*sin(pa),v=2+(a+.5)*4*sin(pa)+b*4*cos(pa),d=F.plaza2(u,v);if(d>-1.5||F.hueco(u,v)<2&&u<54||!pr(d>-5?.62:.9))continue;P('losas',u,v,...gi(pa+floor(rn()*4)*PI/2),{dy:.0})}
P('templo',12.5,-.5,1,.10,{y:12.15});
P('estoa_en_pie',30.5,-19.5,.52,.85,{y:12.3});P('estoa_caida',45,25.5,.30,-.95,{y:12.3});
P('altar',25,4,1,.2);P('pozo',40,14.5,1,.4);P('pedestal',38.5,-4.5,1,.35);P('estela',29.5,13,.9,-.3);P('estela_rota',22,13.5,.8,-.5);P('estela',21,-9,.9,.3,{vx:.10});P('banco',43,-9.6,-.3,1);P('banco',34,18.2,.2,-1);
P('sillares_caidos',47.5,-1.5,.7,.7);P('sillares_caidos',18.5,8.5,.3,1);P('escombro_chico',45,8,1,0);P('columna_caida',50,2.5,.6,1);P('gran_columna_caida',30,8.5,.35,1);P('tinaja',41.3,17.2);P('tinaja_rota',42.6,16.4,.3,1);P('tambor_suelto',34.5,-7,1,.5);P('columna_corta',52,16.5);
// el pozo alto y el que cayó
{const o=PL.pozos[1],u=25.6,v=24.2,y=S(u,v)-.8;for(let k=0;k<14;k++)P(k===13?'anillo_roto':'anillo',u,v,...gi(k*1.1),{y:y+k*1.5});const A=[52.5,-29],Bq=[36,-9.5],l=H(Bq[0]-A[0],Bq[1]-A[1]),d=[(Bq[0]-A[0])/l,(Bq[1]-A[1])/l];let t=0;for(const[n,t,e,gi_]of[['tubo_a',4.6,0,0],['tubo_b',14,.45,.07],]){const U=A[0]+d[0]*t-d[1]*e,V=A[1]+d[1]*t+d[0]*e;P(n,U,V,d[0]-d[1]*gi_,d[1]+d[0]*gi_,{y:12.12})}P('tubo_c',39.8,-10.2,.12,1,{y:12.12});for(const t of[9.5,19.2,21.6])P('sillares_caidos',A[0]+d[0]*t+1,A[1]+d[1]*t+.6,...gi(t),{dy:-.03})}
// ── LA CALLE ── de la plaza al campo
semilla(17);const eje=u=>F.eje(min(u,118)),tan=u=>{const d=eje(u+1)-eje(u-1),l=H(2,d);return[2/l,d/l]};
let q_=0;const fila=(lado,L_)=>{let u=57.5;for(const[n,w,d,ex=0,gir=0]of L_){const c=u+w/2,t=tan(c),D=2.75+d/2+ex,U=c-t[1]*lado*D,V=eje(c)+t[0]*lado*D,a=atan2(-t[0]*lado,t[1]*lado)+gir;P(n,U,V,cos(a),sin(a),{y:S(c,eje(c)+lado*3)+.06,k:2,t:tinta(['Tintoreros','Puerto','Alfareros','Puerto','Tintoreros'][(q_++)%5])});u+=w+.7}};
fila(1,[['casa_tejada',7.8,6.2,0,.05],['casa_portal',7.0,6.4,.0,-.05],['patio_medio',13.2,12,0,.03],['torre_casa',5,4.8,.2,.0],['casa_rasa_c',6.8,5.4,.5,.08],['casa_rasa_b',5.8,5.2,.4,.1]]);
fila(-1,[['casa_media_a',7.4,6,.1,-.05],['casa_entera',5.8,5.2,0,.06],['fuente',5.6,2.9,.55,0],['patio_en_pie',13.2,12,.1,-.03],['casa_tejada',7.8,6.2,.3,-.08],['casa_rasa_a',7.6,6.2,.4,0]]);
for(let u=56;u<111;u+=3.9){const t=tan(u),ok=pr(.86),dv=ok?az(-.25,.25):0;if(ok&&u>=81)P('losas',u,eje(u)+dv,t[0],t[1],{dy:-.035})}
P('puerta',112,eje(112),...tan(112));for(const[n,u,k]of[['tinaja',64,1.95],['tinaja_rota',65.4,2.0],['banco',73,-2.0],['escombro_chico',69,2.4],['pozo',84,-1.75],['escombro_chico',95,-2.2],['sillares_caidos',101,2.6],['tinaja',79,-2.1],['tambor_suelto',60,-1.6],['escombro_chico',77.5,2.3]]){const t=tan(u);P(n,u-t[1]*k,eje(u)+t[0]*k,-t[1]*-Math.sign(k),-t[0]*Math.sign(k),{dy:-.03})}
// camino de tumbas
for(const[u,k,n]of[[118,4,'estela'],[122,-4.2,'estela_rota'],[126,4.4,'pedestal'],[131,-4,'estela'],[136,4.2,'estela_rota'],[141,-4.6,'estela']])P(n,u,eje(118)+k,.4,-k,{vz:az(-.08,.08)});
// ── EL OLIVAR ──
export const MATAS=[];
semilla(8);const {OL,radio}=F,OLB=[];for(let i=0;i<3;i++){let t=az(1);const fin=t+2*PI;while(t<fin){const r=radio(i,t),dt=5.55/r,tm=t+dt/2,rm=radio(i,tm),q=k=>{const a=k,R=radio(i,a);return[OL.u+cos(a)*R,OL.v+sin(a)*R]},a=q(t),b=q(t+dt),l=H(b[0]-a[0],b[1]-a[1]),c=[(a[0]+b[0])/2,(a[1]+b[1])/2],n=[(b[1]-a[1])/l,-(b[0]-a[0])/l];const y=S(OL.u+cos(tm)*(rm+1.2),OL.v+sin(tm)*(rm+1.2));if(t+dt*.6<fin){P(pr(.2)?'terraza_rota':'terraza',c[0]+n[0]*.25,c[1]+n[1]*.25,n[0],n[1],{y:y-.02});OLB.push([c[0]-n[0]*.55,c[1]-n[1]*.55])}t+=dt}}
export const OLIVOS=[];for(let i=0;i<3;i++){const r0=i<2?F.OL.R[i+1]:3,r1=F.OL.R[i];for(let t=az(1);t<6.6;){const r=lp(r0,r1,.5)+az(-1.3,1.3),k=radio(i,t)/F.OL.R[i],u=OL.u+cos(t)*r*k,v=OL.v+sin(t)*r*k;if(F.bancal(u,v)[1]>1.8&&pr(.86))OLIVOS.push([u,v,az(3.6,5.6)]);t+=7.2/r}}
for(const[u,v,h]of[[84,31,4.6],[55,44,4.2],[92,52,4.8],[126,36,4.5],[134,49,5],[82,104,5],[70,108,4.4]])OLIVOS.push([u,v,h]);
semilla(88);for(const[u,v]of OLB)if(H(u-122,v-92)>7&&pr(.48))MATAS.push([u,v,az(.30,.55)]);
// ── LA VIÑA ── abandonada por tramos: tutores tumbados, calles tomadas por matas, linde y parra cercana vivas
semilla(21);const muro=(a,b)=>{const l=H(b[0]-a[0],b[1]-a[1]),n=round(l/2.9),d=[(b[0]-a[0])/l,(b[1]-a[1])/l];for(let i=0;i<n;i++){const t=(i+.5)/n,w=.5*sin(t*5+a[0]),u=lp(a[0],b[0],t)-d[1]*w,v=lp(a[1],b[1],t)+d[0]*w;if(pr(.06))continue;P(pr(.24)?'murete_roto':'murete',u,v,-d[1],d[0],{dy:-.05,ey:.74})}};
export const PARRAS=[];for(const Q of F.VI){for(let i=0;i<4;i++)muro(Q[i],Q[(i+1)%4]);const f=(a,b)=>[0,1].map(k=>lp(lp(Q[0][k],Q[1][k],a),lp(Q[3][k],Q[2][k],a),b)),nb=round(H(Q[3][0]-Q[0][0],Q[3][1]-Q[0][1])/1.35);
 // hileras viejas: tramos con tutores caídos y calles tapadas por matas; se conserva la linde y una parra cercana al paso
 for(let i=0;i<F.NF;i++)for(let j=0;j<nb;j++){const[u,v]=f((i+.5+az(-.05,.05))/F.NF,(j+.6+az(-.15,.15))/nb),h=ru2(u*.17+3,v*.17),ab=ru2(u*.09+11,v*.09-7),cerca=H(u-74.2,v-85.8)<2.8;
  if(!cerca&&(pr(.18)||h>.26||ab>.14&&pr(.52))){if(ab>-.16&&pr(.72))MATAS.push([u+az(-.7,.7),v+az(-.7,.7),az(.52,1.08)]);continue}
  const seca=!cerca&&(h>.15||ab>.08&&pr(.42)||pr(.12)),caida=!cerca&&(ab>-.15||pr(.58));
  const n=cerca?'vid_b':seca?(caida?'vid_seca_caida':'vid_seca'):caida?'vid_caida':pr(.14)?'vid_a':'vid_b';
  P(n,u,v,...gi(az(6.3)),{e:cerca?1.18:az(.90,1.18)});if(!seca)PARRAS.push([u,v,cerca?.78:az(.44,.66)]);
  if(!cerca&&ab>-.18&&pr(.64))MATAS.push([u+az(-.95,.95),v+az(-.8,.8),az(.48,1.02)])}}
P('lagar',83.5,49,-.4,-1);P('colmenas',97,57.5,.6,-1);P('era',98,33,1,.3);P('torre_labranza',52,69,.8,.3,{e:1});
// ── LA CIUDAD DE ALREDEDOR ── los 208 puestos del boceto, con fábrica propia por barrio
const ANCHO={casa_rasa_a:7.4,casa_rasa_b:5.6,casa_rasa_c:6.6,casa_media_a:7.2,casa_media_b:5.4,casa_media_c:6.8,casa_media_d:6.2,casa_tejada:7.6,casa_columnas:7.4,casa_portal:7.0,casa_entera:5.6,torre_casa:4.8,patio_en_pie:13,patio_medio:13};
const OBRA={Puerto:{ras:['casa_rasa_b','casa_rasa_c','casa_rasa_a'],med:['casa_media_c','casa_media_b','casa_portal','casa_media_d'],ent:['casa_portal','casa_media_c','casa_entera']},Cima:{ras:['casa_rasa_c','casa_rasa_b','casa_rasa_a'],med:['casa_media_b','casa_media_d','casa_columnas','casa_media_c'],ent:['casa_entera','casa_columnas','casa_media_b']},Alfareros:{ras:['casa_rasa_a','casa_rasa_c','casa_rasa_b'],med:['casa_media_a','casa_media_d','casa_media_b','casa_media_c'],ent:['casa_tejada','casa_media_d','casa_media_a']},Tintoreros:{ras:['casa_rasa_c','casa_rasa_a','casa_rasa_b'],med:['casa_media_b','casa_media_a','casa_media_d','casa_media_c'],ent:['casa_tejada','casa_columnas','casa_entera']}};
export const mete=CASAS=>{semilla(4);let q=0,ant='';for(const c of CASAS){const[u,v]=uv(c.x,c.z);if(u>50&&v>-26&&v<34||F.plaza2(u,v)<3&&F.hueco(u,v)>0||F.enVina(u,v)||H(u-52,v-69)<7||u>54&&v>34)continue;const gr=max(c.w,c.d),ob=OBRA[c.b]||OBRA.Tintoreros;let n;for(let i=0;i<4;i++){const r=rn();n=c.t==='torre'?'torre_casa':c.r===2?elige(ob.ras):c.r===1?(r<.38?elige(ob.ras):elige(ob.med)):gr>10?(r<.5?'patio_en_pie':'patio_medio'):r<.58?elige(ob.ent):elige(ob.med);if(n!==ant)break}ant=n;
  const w=ANCHO[n],e=cl(c.w/w,.74,1.12),ey=c.t==='torre'?1:az(.86,1.12),giro=c.g+(c.r>=1&&pr(.48)?PI:0);const E=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const X=a*c.w/2,Z=b*c.d/2;const k=uv(c.x+X*cos(c.g)+Z*sin(c.g),c.z-X*sin(c.g)+Z*cos(c.g));return S0(...k)}),lo=min(...E),W=[sin(giro),cos(giro)],D=[W[0]*F.A[0]+W[1]*F.A[1],W[0]*F.B[0]+W[1]*F.B[1]];
  P(n,u,v,D[0],D[1],{y:c.y,e,ey,k:2,t:tinta(c.b)});if(c.y-lo>.7){const k=max(c.w/8.2,c.d/7.2,e*w/8.4),al=c.y-lo+.6,t=al>3.4;P(t?'bancal_alto':'bancal',u,v,D[0],D[1],{y:c.y,e:k,ey:al/(t?5.6:2.6)/k})}q++}return q};
/** las cuestas del monte entre casa y casa: muros de contención, piedra y matas donde no hay casa. Así no queda ladera pelada */
export const cuestas=CASAS=>{semilla(77);const libre=(u,v,m)=>{const[x,z]=xz(u,v);return CASAS.every(c=>{const X=x-c.x,Z=z-c.z,a=X*cos(c.g)-Z*sin(c.g),b=X*sin(c.g)+Z*cos(c.g);return abs(a)>c.w/2+m||abs(b)>c.d/2+m})},T=[];let n=0;
 for(let i=0;i<11500;i++){const u=az(-95,62),v=az(-88,80),r=H(u,v),izq=u>-8&&u<56&&v>26&&v<74;if(r>92||F.hueco(u,v)>(izq?-2.2:-7)||F.plaza2(u,v)<4||F.enVina(u,v)||u>50&&v>-26)continue;const g=[S(u+1.2,v)-S(u-1.2,v),S(u,v+1.2)-S(u,v-1.2)].map(k=>k/2.4),l=H(...g);if(l<(izq?.26:.34))continue;const d=[-g[0]/l,-g[1]/l],y=S(u,v);
  if(T.every(t=>H(t[0]-u,t[1]-v)>(izq?3.7:4.9))&&libre(u,v,izq?.50:1.3)&&l<(izq?2.1:1.5)){const q=[-2.3,2.3].map(k=>[u-d[1]*k,v+d[0]*k]);if(q.every(p=>abs(S(...p)-y)<(izq?1.45:.95)&&libre(...p,izq?.20:.5))){T.push([u,v]);n++;P(pr(.32)?'terraza_rota':'terraza',u,v,d[0],d[1],{y:y-.45,e:az(.80,1.08)});for(let k=0;k<(izq?5:4);k++){const a=az(-3,3);MATAS.push([u-d[1]*a-d[0]*az(.5,1.6),v+d[0]*a-d[1]*az(.5,1.6),az(.35,.85)])}continue}}
  if(l>(izq?.32:.45)&&libre(u,v,izq?.25:.5)){if(pr(izq?.11:.055))P('roca',u,v,...gi(az(6.3)),{dy:-.12,e:az(.55,1.15),vx:0});if(pr(izq?.62:.42))MATAS.push([u,v,az(.3,.88)])}}
 return n};
// la casa del ojo, en el filo
{let b=0,m=9;BO.forEach((q,i)=>{const d=abs(q[1]-3)+(q[0]>4?9:0);if(d<m){m=d;b=i}});const p=en(b,-6.6);P('ojo',p[0],p[1],1,0,{y:S0(...p)+.1})}
