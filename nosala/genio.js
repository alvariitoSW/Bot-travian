// El genio de Janto: lo que hace porque quiere. Va por debajo del trato y de la monta: si nadie le pide nada, manda esto.
//   const G=genio({J,s,b,so,conf,al})      conf() = cuánto se fía, de 0 a 4 · se engancha solo en J.h.genio
//   G.hace → 'libre','mira','acude','huele','sigue','juega','aparta','reclama','pasea' (para quien quiera saberlo) · G.llama() = le has silbado · G.trato(q) = acaba de pasar algo bueno entre los dos
const {sin,cos,min,max,abs,hypot,PI,atan2,exp,random:az}=Math,ang=a=>atan2(sin(a),cos(a)),cl=(x,a=0,b=1)=>min(b,max(a,x)),rr=(a,b)=>a+(b-a)*az(),K=(dt,r)=>1-exp(-dt*r);
export function genio({J,s,b,so=null,conf=()=>1,al=()=>0,dice=()=>{}}){
 const h=J.h,C=b.cuatro,suena=(n,o={})=>{b.donde('cabeza',null,V);so?.pon(n,{x:V.x,y:V.y,z:V.z,...o})},V={x:0,y:0,z:0,set(x,y,z){V.x=x;V.y=y;V.z=z;return V},applyMatrix4(m){const e=m.elements,{x,y,z}=V;V.x=e[0]*x+e[4]*y+e[8]*z+e[12];V.y=e[1]*x+e[5]*y+e[9]*z+e[13];V.z=e[2]*x+e[6]*y+e[10]*z+e[14];return V}};
 const g={hace:'libre',ultd:99,t:0,q:rr(4,8),fase:0,frio:{},lado:1,ru:0,vis:0,pasos:0,sv:0,av:0,meta:null,junto:0,quieto:0,dado:0};
 const pasa=(n,q=9)=>{g.hace=n;g.t=0;g.q=q;g.fase=0;h.ges=null;h.pas=n==='libre'},listo=n=>(g.frio[n]||0)<=0,espera=(n,t)=>g.frio[n]=t;
 const ges=(n,x)=>{J.gesto(n,x)};
 const sueltaS=()=>{if(g.en){g.en=0;s.encara=undefined;s.mira=null;s.alto=0}};
 h.genio=(dt,anda)=>{if(g.en&&g.hace!=='acude')sueltaS();for(const k in g.frio)g.frio[k]-=dt;g.t+=dt;g.dado=max(0,g.dado-dt);const dx=s.x-h.x,dz=s.z-h.z,d=hypot(dx,dz)||1e-3,ru=atan2(dx,dz),de=ang(ru-h.g),F=conf(),cv=(s.v-g.sv)/max(dt,1e-3);g.sv=s.v;/* te echas encima: lo rápido que se acorta la distancia */const cie=(-(dx*(sin(s.g)*s.v)+dz*(cos(s.g)*s.v))/d);g.av+=(cie-g.av)*K(dt,5);
  g.quieto=s.v<.25?g.quieto+dt:0;g.junto=d<3.2&&s.v<.3?g.junto+dt:0;const para=()=>anda(dt,0,null),quieta=()=>{para();if(h.v<.05&&!h.ges)h.clip='quieta'};
  if(h.ges){para();return}
  // ---- lo que no puede esperar ----
  if(g.av>2.6&&d<4.2&&d>.8&&F<2.6&&g.hace!=='aparta'&&g.hace!=='juega'&&listo('aparta')){pasa('aparta',2.2);espera('aparta',9);g.ru=ang(ru+PI+(de>0?-.5:.5));C?.alerta(.6);suena('resopla',{vol:.5})}
  else if(s.v>2.8&&d<11&&F>=1.4&&listo('juega')&&(g.hace==='libre'||g.hace==='sigue'||g.hace==='mira'||g.hace==='pasea')&&d>1.6){pasa('juega',11);espera('juega',38);g.lado=de>0?1:-1;g.aq=az()<.6}
  const H=g.hace;
  if(H==='aparta'){/* se quita de en medio, y luego se vuelve a mirarte */h.ojo=undefined;if(g.t<1.15)anda(dt,1.6,g.ru);else if(abs(de)>.5&&g.t<4)anda(dt,.25,ru);else{para();if(g.t>2.4){pasa('mira',6)}}return}
  if(H==='juega'){/* corre contigo: te adelanta, da la vuelta y te espera con la cabeza alta */const S=sin(s.g),Q=cos(s.g),L=g.lado;
   if(g.fase===0){if(g.t<.25){para();if(!g.r){g.r=1;C?.alerta(.7)}}else{const qx=s.x+S*(3.4+s.v*.7)+Q*2.1*L,qz=s.z+Q*(3.4+s.v*.7)-S*2.1*L,e=hypot(qx-h.x,qz-h.z);anda(dt,cl(s.v*1.12+e*.65,3,8.5),atan2(qx-h.x,qz-h.z));if(e<1.8||g.t>5.5||s.v<.5){g.fase=1;g.t0=g.t;g.a0=h.g}}h.ojo=null}
   else if(g.fase===1){/* una vuelta alegre a tu alrededor */const a=atan2(h.x-s.x,h.z-s.z),R=4.2,na=a+L*.55,qx=s.x+sin(na)*R,qz=s.z+cos(na)*R;anda(dt,g.t-g.t0<2.6?4.5:3.0,atan2(qx-h.x,qz-h.z));h.ojo=undefined;if(g.t-g.t0>(g.aq?3.8:2)){g.fase=2;g.t0=g.t}}
   else if(g.fase===2){h.ojo=undefined;if(abs(de)>.35&&g.t-g.t0<3.2)anda(dt,.3,ru);else{para();if(h.v<.05){g.r=0;ges(az()<.5?'sacude':'relincha');if(h.ges.n==='relincha')so?.pon('relincha',{x:h.x,y:al(h.x,h.z)+1.7,z:h.z});pasa_('mira',7)}}}return}
  if(H==='sigue'){/* sin cuerda: a tu lado, un poco atrás, a tu paso; se para cuando te paras, un momento después */const S=sin(s.g),Q=cos(s.g);if(!g.lk||g.lk<=0){const l=(h.x-s.x)*Q-(h.z-s.z)*S>0?1:-1;if(l!==g.lado){g.lado=l;g.lk=2.5}}g.lk=(g.lk||0)-dt;const L=g.lado,qx=s.x+Q*1.45*L-S*.95,qz=s.z-S*1.45*L-Q*.95,ex=qx-h.x,ez=qz-h.z,e=hypot(ex,ez),va=s.v>.4||e>2.6;
   if(va&&!g.va){g.lat=(g.lat||0)+dt;if(g.lat>rr(.25,.5)||e>4)g.va=true}else if(!va)g.lat=0;if(g.va&&s.v<.3&&e<1.5)g.va=false;
   if(g.va){g.para=0;const lejos=e>1.2,vo=e>11?8.6:e>5.5?4.6:lejos?cl(s.v*1.05+(e-.8)*.9,.9,s.v>2.2||e>2.9?3.6:max(1.7,min(2.15,s.v*1.2+.15))):s.v+cl((ex*S+ez*Q)*.8,-.35,.6),r=lejos?atan2(ex,ez):s.g+cl(((ex*Q-ez*S))*.5,-.5,.5);h.ojo=e>4?undefined:null;anda(dt,vo,r)}
   else{h.ojo=undefined;g.para=(g.para||0)+dt;quieta();if(g.para>7&&h.v<.05){if(F>=2&&listo('reclama')&&d<3&&az()<.6){pasa('reclama',6);espera('reclama',30)}else{pasa('libre',rr(9,15));g.volver=1}}}return}
  if(H==='acude'||H==='reclama'){/* viene a ti a su paso, sin que lo llames, y te huele */h.ojo=undefined;const L=(g.lado=g.fase?g.lado:de>0?-1:1),e=1.62;if(g.fase===0){const a=atan2(-dx,-dz)+L*.16,qx=s.x+sin(a)*e,qz=s.z+cos(a)*e,r=hypot(qx-h.x,qz-h.z);if(s.v>1.2&&g.t>.8){pasa('sigue');g.va=true;return}if(r>.35&&g.t<14)anda(dt,cl(r*1.1,.55,1.35),r>1.1?atan2(qx-h.x,qz-h.z):ru);else if(abs(de)>.3&&g.t<16)anda(dt,.25,ru);else{para();if(h.v<.05){g.fase=1;g.t=0}}}
   else if(H==='acude'){h.v=h.w=0;h.clip='huele';/* el morro se queda a un palmo de ti, ni lejos ni dentro */b.donde('cabeza',[0,1.44,1.30],V);{const e_=hypot(V.x-s.x,V.z-s.z)-.40,q_=cl(e_*1.6,-.22,.10)*dt;if(abs(e_)>.02&&g.t>.35){h.x+=sin(h.g)*q_;h.z+=cos(h.g)*q_}}if(s.v<.3){/* y tú te vuelves a mirarlo */s.encara=ru+PI;s.mira=atan2(V.x-s.x,V.z-s.z);s.alto=.16;g.en=1}else sueltaS();h.ojo=undefined;if(g.t>.7&&!g.so){g.so=1;suena('resopla',{vol:.35,tono:1.1})}if(g.t>3.4||s.v>1){g.so=0;sueltaS();pasa(s.v>1?'sigue':'mira',8);espera('acude',26)}}
   else{/* quiere que hagas algo: te da con el morro y espera */h.v=h.w=0;if(!g.em){g.em=1;ges('empuja')}else{g.em=0;pasa('mira',9)}}return}
  if(H==='mira'){/* te atiende: la cara hacia ti; si tardas, se vuelve entero */h.ojo=undefined;if(abs(de)>1.25&&g.t>1.1||g.vu){g.vu=abs(de)>.35;anda(dt,.25,ru)}else quieta();
   if(s.v>.9&&d>3.4&&d<16&&(F>=2||g.dado>0)){pasa('sigue');return}
   if(d<9&&F>=1&&g.quieto>2.2&&listo('acude')&&d>2.1&&g.t>1.5){pasa('acude');return}
   if(g.junto>16&&F>=2&&listo('reclama')){pasa('reclama');espera('reclama',40);return}
   if(g.t>g.q&&h.v<.05){g.vu=false;pasa('libre',rr(8,16))}return}
  if(H==='pasea'){/* la hierba de allí parece mejor */h.ojo=null;const mx=g.meta[0]-h.x,mz=g.meta[1]-h.z,m=hypot(mx,mz);if(m<.8||g.t>14)pasa('libre',rr(10,20));else anda(dt,min(1.15,.45+m*.5),atan2(mx,mz));if(s.v>2&&d<7)pasa('mira',4);return}
  // ---- suelto: pasta a pasitos, levanta la cabeza, se cambia de sitio ----
  if(F>=2&&s.v>1&&d>5.5&&d<22&&(g.dado>0||F>=2.6)){pasa('mira',5);return}
  if(d<5.5&&g.ultd>=5.5||d<4&&s.v>1&&g.t>3){g.ultd=d;h.pas=false;C?.alerta(.35);pasa('mira',rr(5,9));return}g.ultd=d;
  if(h.v>.36){para();return}h.ojo=h.pas?null:undefined;
  if(h.pas){/* mientras pasta da un paso cada pocos bocados, con la cabeza abajo */g.pa=(g.pa??rr(2.5,5))-dt;if(g.pa<0&&g.pa>-1.35){const v=.34*sin(PI*cl(-g.pa/1.35)),a=h.g+.18*sin(g.t*.4),nx=h.x+sin(a)*v*dt,nz=h.z+cos(a)*v*dt;if(J.libre(nx+sin(h.g)*1.1,nz+cos(h.g)*1.1)){h.x=nx;h.z=nz;h.g=ang(h.g+.10*v*dt*sin(g.t*.3)*6)}}else if(g.pa<=-1.35)g.pa=rr(3.5,8);h.v=h.w=0;h.fz=0;h.clip='pasta';so&&(g.ms=(g.ms||0)-dt)<0&&(g.ms=rr(.8,1.5),d<8&&suena('masca',{vol:.35}))}
  else{para();if(h.v<.05)h.clip='quieta'}
  if(g.t>g.q){g.t=0;if(h.pas){h.pas=false;g.q=rr(3.5,8);const r=az();if(r<.16)ges('sacude');else if(r<.3)ges('resopla')}else if(az()<.32){for(let i=0;i<12;i++){const a=h.g+rr(-1.6,1.6),r=rr(3.5,8),x=h.x+sin(a)*r,z=h.z+cos(a)*r;if(J.libre(x,z)&&hypot(x-s.x,z-s.z)>2.5&&(!g.casa||hypot(x-g.casa[0],z-g.casa[1])<16)){g.meta=[x,z];pasa('pasea');return}}}else{h.pas=true;g.q=rr(9,20)}}};
 const pasa_=(n,q)=>{g.hace=n;g.t=0;g.q=q;g.fase=0;h.pas=false};
 return{g,get hace(){return g.hace},pasa,/** acaba de pasar algo bueno: se queda contigo */trato(){g.dado=45;pasa_('mira',8);espera('acude',12)},llama(){pasa_('mira',12);g.dado=max(g.dado,20)},casa(x,z){g.casa=[x,z]}}}
