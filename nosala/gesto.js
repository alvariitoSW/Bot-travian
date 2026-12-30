// Lo que el actor no llevaba encima: la mirada, el aliento, el peso en una pierna, echarse adelante al salir y atrás al frenar, lo que hace cuando no hace nada…
// y, si va armado, el peso del escudo y la espada baja. Retoca los giros locales del cuerpo (mov.js) antes de colocarlo.
import {J,NJ,qmul,qnor,qeje,slerp} from './cuerpo.js';import {manoNueva,pide} from './dedos.js';
const {sin,cos,abs,min,max,exp,hypot,PI}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),lp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},ang=a=>Math.atan2(sin(a),cos(a));
/** postura media de los brazos al andar: hacia ella tira el peso de lo que lleva */
export function porte(B,tipo='a',v0=1,v1=1.6){const L=new Float32Array(NJ*4),o={},ref=new Float32Array(NJ*4);let n=0;for(let f=0;f<B.n;f+=5){if(B.clips[B.clip[f]][1]!==tipo)continue;B.av(f,0,o);if(o.vz<v0||o.vz>v1)continue;B.lee(f,0,L);for(let j=0;j<NJ;j++){const i=j*4,s=ref[i]*L[i]+ref[i+1]*L[i+1]+ref[i+2]*L[i+2]+ref[i+3]*L[i+3]<0?-1:1;for(let c=0;c<4;c++)ref[i+c]+=L[i+c]*s}n++}for(let j=0;j<NJ;j++)qnor(ref,j*4);return ref}
const nor=v=>{const l=hypot(...v);return v.map(x=>x/l)},cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/** las manos por delante, a la altura del pecho: brazo y antebrazo de cada lado (giros locales, sacados de horno/cuerpo/estilo.py) */
const TOPE={L:[[-.237,-.080,-.382,.890],[-.157,-.280,.427,.846]],R:[[-.102,.149,.270,.946],[-.055,.217,-.445,.867]]};
/** lo que hace un brazo cuando no hace nada, para que se vea también desde lejos: [cuánto dura, u => grados que se suman (adelante, separado, codo, hacia dentro, abierto a un lado), u => mano (puño, abierta), cuánto se la mira, cada cuánto sale] */
const tr=(a,b,c,d,u)=>ss(a,b,u)*(1-ss(c,d,u)),on=(f,u)=>sin(2*PI*f*u),VIDA={
 frente:[3.2,u=>{const e=tr(.22,.95,1.95,2.8,u),f=tr(0,.62,2.2,3.1,u);return[107*e,2*e,101*f,12*e,(24+24*ss(1.0,1.8,u))*e]},u=>[.12,.25*tr(.5,.8,1.8,2.2,u)],0,1.3],
 cadera:[5.6,u=>{const e=tr(0,.7,4.8,5.6,u);return[-42*e,47*e,97*tr(.05,.75,4.75,5.5,u)+1.5*on(.3,u)*e,33*e,-5*e]},u=>[.35*tr(.5,.8,4.6,5,u),0],0,1.4],
 palma:[3.0,u=>{const e=tr(0,.6,2.2,3,u);return[15*e,8*e,64*e+5*on(.7,u)*e,3*e]},u=>[.95*tr(1.1,1.35,1.6,1.95,u),tr(.25,.7,1.0,1.2,u)*.8],1],
 limpia:[2.3,u=>{const e=tr(0,.4,1.8,2.3,u),q=on(1.45,u-.35)*tr(.3,.5,1.6,1.8,u);return[e*13+11*q,-1.5*e,e*30-13*q,20*e]},u=>[0,.75*tr(.1,.4,1.7,2.1,u)],.35],
 sacude:[1.5,u=>{const e=tr(0,.28,1.0,1.5,u),q=on(4.4,u)*tr(.2,.32,.8,1.0,u);return[7*e,12*e,40*e+12*q,4*e+8*q]},u=>[0,.45*tr(.1,.3,1.0,1.4,u)],.3],
 cinto:[4.2,u=>{const e=tr(0,.65,3.4,4.2,u);return[-7*e,19*e,84*e+2*on(.4,u)*e,42*e]},u=>[.45*tr(.5,.8,3.3,3.7,u),0],0],
 aprieta:[2.0,u=>{const e=tr(0,.4,1.3,2,u);return[5*e,4*e,30*e,6*e]},u=>[tr(.3,.55,.95,1.35,u),.35*tr(1.25,1.5,1.6,1.95,u)],.5]};
export function gestos(B){const ref=porte(B),calma=porte(B,'q',-1,.05),corre=porte(B,'c',2.5,4);const HOJA=nor([.363,.421,.460]),ANTE=nor([-.145,-.109,.190]),baja=nor(cruz(HOJA,ANTE)),codo=nor(cruz([-.166,-.205,.026],[-.144,-.109,.190])),codoI=nor(cruz([.157,-.185,.028],[.125,-.129,.188]));
 // lo que hace cuando no hace nada: trozos de actor que solo mandan de la cintura para arriba (mov2, tipo Q)
 const RE=B.clips.filter(c=>c[1]==='Q').map(c=>({nom:c[0],ini:c[2],n:c[3]})),QA=new Float32Array(NJ*4),QB=new Float32Array(NJ*4),ult=[];let nA=0;const azar=()=>{const a=sin(++nA*12.9898)*43758.5453;return a-Math.floor(a)};
 const g={po:1,su:0,corre:0,para:0,ladeo:0,cuesta:0,agua:0,vado:0,solo:0,oj:0,ojT:3,ojN:0,mira:0,cabeceo:0,fatiga:0,al:0,inc:0,pe:0,ca:0,pl:0,plM:.8,plT:5,plV:0,tope:0,topeV:0,eq:0,/** el gesto suelto de un brazo: {q,i,u} · cuánto falta para el siguiente */vi_:null,viT:1.6,viU:'',viL:0,re:null,reK:0,reT:4.5,
  /** lo que hace el cuerpo, para las manos (dedos.js) */
  mano:manoNueva(),
  /** mirada = hacia dónde mira la cámara (rumbo del mundo), o null · rumbo = hacia dónde quiere ir, o null · suelto = un gesto entero manda · agach = agachado · tope = algo le corta el paso · ocupa = tiene una mano en algo · dos = tiene las dos (apunta, dibuja, enciende): no aparta la vista · falto = aliento que ha gastado, 0…1 · mar() = rumbo del mar */
  haz(L,s,dt,{mirada=null,alto=0,cuesta=0,agua=0,porte=1,suelto=0,rumbo=null,agach=false,tope=0,ocupa=false,dos=false,cansado=0,falto=0,frio=0,mar=()=>PI}={}){const v=hypot(s.vx,s.vz),K=t=>1-exp(-dt*t),k=K(5);g.corre+=(cl((v-1.7)/1.2)-g.corre)*k;const r=g.corre,sg=sin(s.g),cg=cos(s.g);
   g.po+=(porte-g.po)*K(7);g.su+=(suelto-g.su)*K(7);g.para+=(cl(1-v/.35)-g.para)*K(4);const po=g.po,li=1-g.su;
   const pon=(j,x,y,z,a,antes)=>{const q=qeje(x,y,z,a);if(antes)qmul(L,j*4,q,0,L,j*4);else qmul(L,j*4,L,j*4,q,0);qnor(L,j*4)};
   if(po>.01){// el escudo pesa: ese brazo se balancea la mitad y al correr no sube a la cara. Parado, los brazos cuelgan con lo que llevan
    const P=(j,w)=>slerp(L,j*4,L,j*4,ref,j*4,w*po);P(J['clavicle.L'],.35);P(J['upperarm01.L'],lp(.42,.52,r));P(J['lowerarm01.L'],lp(.35,.50,r));P(J['upperarm01.R'],.42);P(J['lowerarm01.R'],.30);P(J['wrist.R'],.6);
    if(g.para>.01)for(const[n,w]of[['clavicle.R',.6],['upperarm01.R',.85],['lowerarm01.R',.85],['upperarm01.L',.7],['lowerarm01.L',.7],['head',.5],['neck01',.4]]){const j=J[n];slerp(L,j*4,L,j*4,calma,j*4,w*g.para*li*po)}
    // el brazo de la espada, algo separado; la hoja, hacia abajo y hacia delante
    pon(J['upperarm01.R'],0,0,1,-lp(.10,.16,r)*po,true);pon(J['upperarm01.L'],0,0,1,lp(.05,.10,r)*po,true);pon(J['wrist.R'],...baja,lp(.80,.75,r)*po);pon(J['lowerarm01.R'],...codo,-lp(.24,.05,r)*po,true)}
   // ---- cuando no hace nada: un gesto cada bastantes segundos, nunca el mismo seguido; si se mueve, se corta ----
   const para=hypot(s.svx,s.svz)<.15&&v<.6&&rumbo===null&&!agach&&!suelto&&!dos&&porte<.5&&!tope,nada=para&&!ocupa;let gw=0;
   if(RE.length){if(!nada){g.reT=max(g.reT,3.5+3*azar());g.reK=max(0,g.reK-dt/.16)}else if(g.re){const q=g.re;g.reK=q.t>q.n/30-.5?max(0,g.reK-dt/.45):min(1,g.reK+dt/.45)}else if((g.reT-=dt)<0){
     const rm=mar(),dm=abs(ang(rm-s.g)),pe=q=>ult.includes(q.nom.slice(0,3))?0:/^mar/.test(q.nom)?dm<1.25?3:.35:q.nom==='frio'?frio>.3||cansado>.3?1.6:0:q.nom==='jarras'?cansado>.3?.3:1:1;let S=0;for(const q of RE)S+=pe(q);let a=azar()*S;const q=RE.find(q=>(a-=pe(q))<0);
     if(q){g.re={...q,t:0,e:q.nom==='jarras'||q.nom==='frio'?azar()<.5?1:0:azar()<.3?1:0,ma:/^mar/.test(q.nom)&&dm<1.25?1:0,mar:rm};ult.push(q.nom.slice(0,3));if(ult.length>(RE.length>5?3:2))ult.shift()}else g.reT=4}
    if(g.re){const q=g.re;q.t+=dt;if(g.reK<=0&&q.t>.3||q.t*30>=q.n-1){g.re=null;g.reK=0;g.reT=7+8*azar()}else{gw=ss(0,1,g.reK);const x=min(q.t*30,q.n-1.001),f=x|0,u=x-f;B.lee(q.ini+f,q.e,QA);B.lee(q.ini+f+1,q.e,QB);for(let j=1;j<15;j++){slerp(QA,j*4,QA,j*4,QB,j*4,u);slerp(L,j*4,L,j*4,QA,j*4,gw)}}}}
   // ---- el peso en una pierna: la cadera se va a ese lado, el otro lado baja y los hombros lo compensan ----
   if((g.plT-=dt)<0){g.plT=6+8*azar();g.plM=(g.plM>0?-1:1)*(.7+.3*azar())}{const y=3.2,m=para?g.plM*(1-.5*gw):0,x=g.pl-m,e=exp(-y*dt*(para?1:2.2)),q=g.plV+x*y;g.pl=m+e*(x+q*dt);g.plV=e*(g.plV-q*y*dt)}
   if(abs(g.pl)>.004){const w=g.pl;s.ox+=.030*w;s.oy-=.004*abs(w);pon(0,0,0,1,.060*w,true);pon(0,0,1,0,.07*w,true);pon(1,0,0,1,-.045*w,true);pon(2,0,0,1,-.035*w,true);pon(3,0,0,1,-.020*w,true);pon(2,0,1,0,-.05*w,true);pon(6,0,0,1,.045*w,true);pon(6,0,1,0,-.02*w,true)}
   // ---- al salir se echa adelante y empuja; al frenar, el peso atrás y las rodillas ceden ----
   {/* el que echa a correr ya se inclina él: de esto, menos */const co_=s.B.clips[s.B.clip[s.f]][1],a=(s.sax*sg+s.saz*cg)*li*(agach?.35:1)*(co_==='c'||co_==='e'?.45:1),m=cl(a*(a>0?.034:.030),-.17,.13);g.inc+=(m-g.inc)*K(m>g.inc===m>0?16:7);const w=g.inc;if(abs(w)>.002){s.oz+=w*(w>0?.16:.22);if(w<0)s.oy+=w*.16;pon(0,1,0,0,w*.36,true);pon(1,1,0,0,w*.30,true);pon(2,1,0,0,w*.22,true);pon(3,1,0,0,w*.12,true);pon(4,1,0,0,-w*.30,true);pon(6,1,0,0,-w*.42,true)}}
   // ---- corriendo, ninguna zancada sale igual que otra: tronco, hombros y brazos cambian un poco y despacio; sin aliento, se vence hacia delante y la cabeza cae ----
   if(r>.02&&!s.ges){const w=r*li,x=g.vi=(g.vi||0)+dt,a=(sin(x*.83)+.7*sin(x*1.37+1.1))*w,b=(sin(x*.61+2.3)+.7*sin(x*1.09))*w,c=(g.fa=(g.fa||0)+(falto*falto-(g.fa||0))*K(1.5))*w;pon(1,1,0,0,.012*a+.030*c,true);pon(2,1,0,0,.040*c,true);pon(3,0,0,1,.014*b,true);pon(3,0,1,0,.016*a,true);pon(5,1,0,0,-.012*a,true);pon(6,1,0,0,.045*c-.012*a,true);pon(6,0,0,1,-.010*b,true);for(const[l,q]of[['L',a],['R',-b]]){pon(J['upperarm01.'+l],1,0,0,-.030*q+.05*c,true);pon(J['upperarm01.'+l],0,0,1,(l==='L'?1:-1)*(.012*b+.02*c),true)}}
   // ---- con algo en la mano (el arco, un palo), ese brazo va más recogido: no lo sacude a cada zancada ----
   for(const l of['L','R']){const k='ag'+l;g[k]=(g[k]||0)+(((s.agarra?.[l]||0)>.5?r*li:0)-(g[k]||0))*K(4);if(g[k]>.01){const u=J['upperarm01.'+l]*4;slerp(L,u,L,u,corre,u,.55*g[k]);slerp(L,u+4,L,u+4,corre,u+4,.40*g[k])}}
   // ---- cuesta arriba se echa adelante y cuesta abajo se frena; en la curva se inclina hacia dentro ----
   g.cuesta+=(cl(cuesta,-.5,.5)*cl(v/.9)*li-g.cuesta)*K(3.4);g.ladeo+=(cl(Math.atan(v*s.om/9.8)*.62,-.26,.26)*cl((v-1)/1.4)-g.ladeo)*K(6);
   {const l=g.ladeo;s.ox+=l*.30;pon(0,0,0,1,-l*.35,true);pon(1,0,0,1,-l*.35,true);pon(2,0,0,1,-l*.30,true);pon(6,0,0,1,l*.55,true)}
   {const q=g.cuesta,c=q*(q>0?.85:.42);if(abs(c)>.002){s.oz+=c*(q>0?.10:.06);if(q<0)s.oy+=q*.07;pon(0,1,0,0,c*.30,true);pon(1,1,0,0,c*.38,true);pon(2,1,0,0,c*.32,true);pon(4,1,0,0,-c*.40,true);pon(6,1,0,0,-c*.30,true)}}
   // ---- agua: por la rodilla levanta los pies y abre los brazos para no caerse; por la cintura, los lleva en alto ----
   g.agua+=(cl((agua-.55)/.4)*li-g.agua)*K(3);g.vado+=(ss(.10,.38,agua)*cl(v/.5)*li*(agach?.3:1)-g.vado)*K(3.2);s.alza=g.vado;
   {const w=max(g.agua,g.vado*.75),a=g.agua,b=g.vado*(1-a),bal=.10*sin((g.eq+=dt*(1.1+v*1.3))*1.9)*b;if(w>.01){pon(1,1,0,0,.07*w,true);pon(3,0,0,1,bal*.5,true);pon(J['upperarm01.R'],0,0,1,-(.34*a+(.24+bal)*b),true);pon(J['upperarm01.L'],0,0,1,.26*a+(.24-bal)*b,true);pon(J['lowerarm01.R'],...codo,.75*a+.42*b,true);pon(J['lowerarm01.L'],...codoI,.35*a+.42*b,true);pon(J['wrist.R'],...baja,-.55*a*po)}}
   // ---- algo le corta el paso: el cuerpo se frena, las manos van delante y luego se aparta ----
   if(tope&&!g.topeV&&v>.5){g.tope=min(1,.40+v*.26);g.topeT=.20}g.topeV=tope;g.topeT=(g.topeT||0)-dt;if(g.topeT<0)g.tope=max(0,g.tope-dt/.55);g.tp=(g.tp||0)+(g.tope*li-(g.tp||0))*K(g.topeT>0?20:7);
   if(g.tp>.01){const w=g.tp*(1-po)*.95;pon(1,1,0,0,-.08*g.tp,true);pon(2,0,1,0,.10*g.tp,true);for(const l of['L','R']){const a=J['upperarm01.'+l]*4;slerp(L,a,L,a,TOPE[l][0],0,w);slerp(L,a+4,L,a+4,TOPE[l][1],0,w)}}
   // ---- la mirada. Al girar manda el sitio adonde va: primero la cabeza, luego los hombros, y la cadera detrás ----
   if(v<.6&&rumbo===null&&!dos&&(mirada===null||abs(ang(mirada-(g.mAnt??mirada)))<.002))g.solo+=dt;else g.solo=0;g.mAnt=mirada;if(g.solo>2.5&&!g.re){g.ojT-=dt;if(g.ojT<0){g.ojN++;const q=azar();g.oj=g.ojN%2?(q<.5?-1:1)*(.40+.5*q):0;g.ojT=g.ojN%2?1.3+2*q:2+3.5*q}}else{g.oj=0;g.ojT=.8}
   const d=rumbo===null?0:ang(rumbo-s.g),gi=ss(.12,.55,abs(d))*li;let m=0,c=0;if(mirada!==null){const e=ang(mirada-s.g),lim=lp(1.05,.45,cl(v/1.2));m=abs(e)>2.5?0:cl(e,-lim,lim);c=cl(alto,-.35,.35)*.6}if(g.re?.ma){m=cl(ang(g.re.mar-s.g),-1.25,1.25)*.9;c=0}m=cl(lp(m+g.oj,cl(d,-1.2,1.2),gi),-1.2,1.2);
   {const km=K(lp(v>.3?3.2:g.solo>2.5?3.4:2.4,13,gi));g.mira+=(m-g.mira)*km;g.cabeceo+=(c-g.cabeceo)*K(3.2)}g.pe+=(cl(d,-.62,.62)*.62*gi*(agach?.6:1)-g.pe)*K(gi>.1?9:5);
   {const p=g.pe+g.mira*.12;pon(1,0,1,0,p*.28,true);pon(2,0,1,0,p*.36,true);pon(3,0,1,0,p*.36,true);const h=cl(g.mira-p,-1.05,1.05);pon(4,0,1,0,h*.30,true);pon(5,0,1,0,h*.34,true);pon(6,0,1,0,h*.36,true);pon(6,1,0,0,g.cabeceo,true)}
   // ---- el aliento: se ve en el pecho y en los hombros; corre y luego jadea. Derrengado, jadea siempre y va cabizbajo ----
   g.fatiga=max(cl(g.fatiga+dt*(r>.6?.11:-.075)),.55*cansado);{const f=g.fatiga;g.al+=dt*lp(.25,.80,f)*2*PI;const a=sin(g.al)+.25*sin(g.al*2),am=lp(.024,.056,f)*(1-r*lp(.6,.25,f))*(agach?.6:1)*lp(1,.45,po);pon(2,1,0,0,-a*am,true);pon(3,1,0,0,-a*am*.7+f*(1-r)*.06,true);pon(5,1,0,0,a*am*1.1,true);pon(J['clavicle.L'],0,0,1,a*am*1.25,true);pon(J['clavicle.R'],0,0,1,-a*am*1.25,true);pon(J['upperarm01.L'],0,0,1,-a*am*.6,true);pon(J['upperarm01.R'],0,0,1,a*am*.6,true);if(cansado>.01&&v<.5&&li>.5){const w=cansado*(1-cl(v/.5))*(1-gw);pon(2,1,0,0,.07*w,true);pon(3,1,0,0,.06*w,true);pon(5,1,0,0,.10*w,true);pon(6,1,0,0,.08*w,true)}}
   // ---- parado, los brazos no son dos palos: se mecen un poco, cada uno a su aire, y de vez en cuando uno hace algo pequeño. Primero el que la capa deja ver ----
   {const w=(g.bz=(g.bz||0)+((para?1:0)-(g.bz||0))*K(para?2:9))*(1-gw)*li,t=g.bzT=(g.bzT||0)+dt,oc=l=>max(s.agarra?.[l]||0,s.apoya?.[l]||0)>.2;let c=g.vi_;if(c&&(!nada||g.reK>.05||oc(c.l)))c.fuera=true;
    if(c){c.u+=dt;c.k=c.fuera?max(0,c.k-dt/.22):1;if(c.u>=VIDA[c.q][0]||c.k<=0){g.vi_=c=null;g.viT=1.3+2.6*azar()}}
    else if(nada&&w>.6&&g.reK<=0&&(g.viT-=dt)<0){const l=(g.viL=azar()<.68?0:1)?'R':'L';if(oc(l))g.viT=1;else{/* cansado se seca el sudor más a menudo */const pe=q=>q===g.viU||q===g.viV?0:(VIDA[q][4]||.8)*(q==='frente'&&g.fatiga>.35?2.4:1);let S=0;for(const q in VIDA)S+=pe(q);let x=azar()*S;const q=g.viP||Object.keys(VIDA).find(q=>(x-=pe(q))<0)||'palma';g.viV=g.viU;g.viU=q;c=g.vi_={q,l,u:0,k:1};g.reT=max(g.reT,VIDA[q][0]+1.2)}}
    for(const l of['L','R']){const i=l==='L'?0:1,z=i?-1:1,f=i?1.31:1;let a=(2.4*sin(t*.83*f+i*2)+1.5*sin(t*1.57*f))*w,b=1.3*sin(t*.61*f+i)*w,o=(3+3.4*sin(t*.97*f+1.7*i)+1.8*sin(t*1.9*f))*w,d=(4*sin(t*.53*f+i*4))*w;if(oc(l))a=b=o=d=0;let y=0;if(c?.l===l){const e=VIDA[c.q][1](c.u);y=(e[4]||0)*c.k;a=a*.4+e[0]*c.k;b=b*.4+e[1]*c.k;o=o*.4+e[2]*c.k;d=d*.4+e[3]*c.k}
     if(abs(a)+abs(b)+abs(o)+abs(d)<.01)continue;const u=J['upperarm01.'+l],G=PI/180;pon(u,0,1,0,-z*d*G,true);pon(u,1,0,0,-a*G,true);pon(u,0,0,1,z*b*G,true);if(y)pon(u,0,1,0,z*y*G,true);pon(J['lowerarm01.'+l],...(i?codo:codoI),o*G,true)}
    const m=c?VIDA[c.q][3]*ss(.1,.7,c.u)*(1-ss(VIDA[c.q][0]-1,VIDA[c.q][0]-.2,c.u))*c.k:0;if(m>.01){pon(4,1,0,0,.12*m,true);pon(5,1,0,0,.16*m,true);pon(6,1,0,0,.20*m,true);pon(5,0,1,0,(c.l==='L'?.12:-.12)*m,true);pon(6,0,1,0,(c.l==='L'?.16:-.16)*m,true)}}
   // ---- las manos: aquí solo se cuenta qué hace el cuerpo; quien decide es dedos.js ----
   pide(g.mano,s,dt,{po,tope:g.tp,vado:g.vado,agach,re:g.re?.nom,gw,cansado,frio,fatiga:g.fatiga,al:g.al,ocupa});{const c=g.vi_;if(c){const e=VIDA[c.q][2](c.u),m=g.mano[c.l];m.puno=max(m.puno,e[0]*c.k);m.abre=max(m.abre,e[1]*c.k)}}}};return g}
