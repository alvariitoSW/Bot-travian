// Las cuentas de «Un minuto al timón»: cómo pesa el barco, cuándo llega cada ola y cómo se juzga. Sin dibujo: corre también en Node (test/nosala-timon.test.mjs).
// Rumbo g: la proa mira a (sen g, cos g). Timón −1..1: positivo = a la derecha (estribor), y el rumbo baja.
const{sin,cos,exp,PI,min,max,abs,sign,hypot,atan2}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const ang=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a},GR=180/PI;
/** cómo pesa. giro: rad/s por m/s de andar · tarda: segundos en obedecer · calma y boga: a cuánto anda (m/s) */
export const PESO={giro:.036,tarda:1.7,calma:2.5,boga:4.7,anda:1.9,aliento:14,recobra:8};
/** las tres. aviso y llega: segundos · viene: grados desde la proa cuando se avisa (+ = babor) · alto y largo en metros */
export const OLAS=[{n:'frente',aviso:15.5,llega:25,viene:26,alto:6.6,largo:13.5},{n:'lado',aviso:30.5,llega:43.5,viene:62,alto:6.2,largo:13},{n:'ultima',aviso:49,llega:63.5,viene:-46,alto:19,largo:29,quieto:9}];
/** hasta cuántos grados de la proa se toma bien una ola: remando, algo más. A la última no se sube sin remar, salvo clavada */
export const BIEN={quieto:18,remando:30},FIN=66.2,CAE=1.8;
/** lo que se grita: siempre dice hacia dónde y, si hace falta, que remen. Cuenta con que el barco sigue girando solo: calla antes de llegar, y si te pasas manda al otro lado */
export const grito=(S,A)=>{const O=S.ola;if(!O||O.juicio||O.d<0){A.si=false;return''}const p=(S.rel-S.w*1.5)*GR,a=abs(p),edad=S.t-O.aviso;if(!A.si){if(a>13&&(edad<.2||O.llega-S.t<9)){A.si=true;A.rema=a>32||O.n==='ultima'}}else if(a<6){A.si=false}
 if(O.n==='frente'&&edad<2.2)return'¡Ola! ¡La proa contra ella!';return A.si?`¡A la ${p>0?'izquierda':'derecha'}${A.rema?' y remad':''}!`:O.n==='ultima'?'¡Remad!':''};
/** por qué se perdió: no llegaste, te pasaste, o con los remos habría bastado */
export const CAUSA={corto:['¡De lado! Faltó girar','te cogió de lado. Gira en cuanto la veas, y rema: remando, el barco gira antes.'],pasado:['¡Te pasaste de giro!','te pasaste. Suelta el timón un poco antes: el barco sigue girando solo.'],remo:['¡Faltó remar!','casi pasa bien: faltó remar.']};
/** la fuerza de la mar en cada momento: diez segundos de calma, crece, y entre ola y ola afloja un poco */
export const mar=t=>.07+.43*ss(9,23,t)+.10*ss(27,40,t)+.10*ss(46,58,t);
/** lo que le falta a la ola para llegar (m). La última frena debajo del barco: subes y subes, y no baja */
export const falta=(o,t)=>{const s=o.llega-t;if(o.n!=='ultima')return s>4?34+(s-4)*13:s*8.5;const c=1.5;return s>8?52+(s-8)*13:s>0?c+(52-c)*(s/8)**1.12:c*exp(s*.6)};
export function travesia({azar=Math.random,rumbo=0}={}){const A={};let toque=0,cansado=false,ola=-1,emp=0,q1=azar()*7,q2=azar()*7;
 const S={t:0,x:0,z:0,g:rumbo,w:0,v:PESO.calma,cana:0,fuerza:0,aliento:1,fase:0,kA:mar(0),olas:[],ola:null,esc:0,fin:false,hasta:FIN,grito:'',fardos:[1,1,1],
  /** el rumbo por el que viene la ola, desde el barco */
  get rel(){return S.ola?ang(S.ola.de-S.g):0},
  paso(dt,{timon=0,rema=false}={}){const ev=[];if(S.fin)return ev;S.t+=dt;const t=S.t;S.kA=mar(t);
   // ---- la orden de remar: un toque son dos segundos y pico; y se cansan ----
   if(rema)toque=max(toque,2.4);else toque=max(0,toque-dt);if(S.aliento<=0)cansado=true;if(S.aliento>.4)cansado=false;const pide=toque>0&&!cansado;S.fuerza+=((pide?1:0)-S.fuerza)*(1-exp(-dt/(pide?.45:.8)));S.aliento=cl(S.aliento+(pide?-dt/PESO.aliento:dt/PESO.recobra));S.cansado=cansado;
   const f0=S.fase;S.fase+=dt*(.44+.30*S.fuerza-(cansado?.08:0));if(Math.floor(S.fase)>Math.floor(f0))ev.push({t:'palada',f:S.fuerza});if(Math.floor(S.fase+.58)>Math.floor(f0+.58))ev.push({t:'sale',f:S.fuerza});
   // ---- andar y girar ----
   const vT=PESO.calma*(cansado?.8:1)+(PESO.boga-PESO.calma)*S.fuerza,tira=S.fase%1<.42?1.28:.80;S.v+=(vT*tira-S.v)*(1-exp(-dt/PESO.anda));S.cana+=(cl(timon,-1,1)-S.cana)*(1-exp(-dt*16));
   let wT=-S.cana*S.v*PESO.giro;const r=S.rel;
   // la mar tuerce la proa: la quiere de través, y además da tirones
   const m=max(0,S.kA-.1);wT+=m*(.085*sin(.61*t+q1)+.065*sin(1.07*t+q2));if(S.ola){const c=ss(70,14,S.ola.d)*(S.ola.d>-6?1:0);wT-=sign(r||1)*c*.045*min(1,abs(r)*2+.25)*(S.ola.n==='ultima'?.8:1)}
   emp*=exp(-dt*1.1);S.w+=(wT+emp-S.w)*(1-exp(-dt/PESO.tarda));S.g+=S.w*dt;S.x+=sin(S.g)*S.v*dt;S.z+=cos(S.g)*S.v*dt;S.esc*=exp(-dt*.75);
   // ---- las olas ----
   const o=OLAS[ola+1];if(o&&t>=o.aviso){ola++;S.ola={...o,i:ola,de:S.g+o.viene/GR,d:0,juicio:null};ev.push({t:'aviso',ola:S.ola})}
   if(S.ola){const O=S.ola;O.d=falta(O,t);O.dx=-sin(O.de);O.dz=-cos(O.de);
    if(!O.juicio&&t>=O.llega-(O.n==='ultima'?.9:0)){const g=abs(r)*GR,rem=toque>0||S.fuerza>.35||S.v>3.4,to=rem?BIEN.remando:O.quieto||BIEN.quieto,bien=g<=to,mal=bien?0:cl(.45+(g-to)/70);O.juicio={n:O.n,grados:Math.round(g),lado:r>0?1:-1,rema:rem,bien,mal,causa:bien?'':g<=BIEN.remando?'remo':sign(r)===sign(O.viene)?'corto':'pasado'};if(!bien&&O.n==='ultima')S.hasta=FIN+CAE;S.olas.push(O.juicio);if(!bien){S.fardos[O.i]=0;emp=-sign(r)*.20*mal;S.v*=1-.6*mal;S.esc=sign(r)*mal}ev.push({t:'llega',ola:O,...O.juicio})}
    if(O.n!=='ultima'&&O.d<-75)S.ola=null}
   S.grito=grito(S,A);if(t>=S.hasta){S.fin=true;ev.push({t:'fin'})}
   return ev}};return S}
/** manos de mentira, para las pruebas: (S) → {timon, rema} */
export const MANOS={buena:(quiere=null)=>S=>{if(S.ola){quiere=S.ola.d>-20?S.ola.de:quiere}else quiere??=S.g;const e=ang(quiere-S.g);return{timon:cl(-(e*2.6-S.w*4.5),-1,1),rema:!!S.ola&&S.ola.d>-4&&S.aliento>.12&&(abs(e)>.25||S.ola.d<45)}},nada:()=>()=>({}),
 loca:azar=>{let h=0,m={};return S=>{if(S.t>h){h=S.t+.4+azar()*1.4;m={timon:azar()*2-1,rema:azar()<.4}}return m}},
 // quien hace, tarde y a golpes, lo que dice el letrero y nada más
 obediente:(tarde=.9)=>()=>{const C=[];return S=>{C.push([S.t,S.grito]);while(C.length>1&&C[1][0]<=S.t-tarde)C.shift();const g=C[0][1];return{timon:/izquierda/.test(g)?-1:/derecha/.test(g)?1:0,rema:/remad/i.test(g)}}},
 // quien lo coge por primera vez: tarda casi un segundo en ver las cosas, mueve a golpes y se pasa
 nueva:azar=>{const C=[];let u=0;return S=>{C.push([S.t,S.rel]);while(C.length>1&&C[0][0]<S.t-1.1)C.shift();const e=S.ola&&S.ola.d>-10?C[0][1]:0;if(abs(e)>.22)u=-sign(e);else if(abs(e)<.12)u=0;return{timon:u,rema:!!S.ola&&S.ola.d>0&&S.ola.d<75&&azar()<.008}}}};
