// Una noche en la loma: junta la isla, el soldado, el cíclope y las reglas (ciego.js). Aquí no hay teclado ni botones: eso es de la página (noche.js).
import * as T from 'three';import {alt,cl,ss,lp} from './terreno.js';import {mata,ARB} from './isla.js';import {armario,LLEVA} from './ropa.js';import {caminante,camara} from './andar.js';import {bancoDe,ang} from './mov.js';import {poses} from './pose.js';import {bicho} from './bicho.js';import {armas} from './arco.js';import {tablilla} from './tablilla.js';import {ciego,FLECHAS,AIRE} from './ciego.js';import {lumbre} from './lumbre.js';import {canto} from './dia.js';import {golpes} from './golpes.js';import {J,qrot} from './cuerpo.js';import {alRaso,llama} from './cielo-reglas.js';
const {hypot,atan2,sin,cos,PI,abs,min,max,exp,sqrt}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const INI=[4,14,PI],FUEGO=[5.15,11.25,2.42];const GES=['coge','tira','cae','levanta','sienta','alza'];
export async function partida(M,lee,{huella=()=>{},cielo=null}={}){
 const B=await bancoDe(lee,M.D.ind.huesos,GES);
 const bi=await bicho(M,lee,'ciclope',{tex:M.movil?.5:1}),so=M.soldado();so.desarma();(await armario(M,lee)).viste(so,LLEVA.isla);const po=poses(B.E),ar=armas(M),arco=ar.arco(),enMano=ar.flecha(),china=ar.piedra(),roca=ar.roca();for(const o of[arco.o,enMano,china,roca]){o.visible=false;M.e.add(o)}
 const P={M,bi,so,N:null,ev:[],mano:'piedra',ap:0,te:0,apunta:false,sit:null,tr:0,golpe:0,fov:50,blanco:V(),cae:0,fase0:0,al:1.42,hom:.42};
 const s=P.s=caminante(B,M.ob,{x:INI[0],z:INI[1],g:INI[2],armado:false,huella:(x,z,r,izq)=>{const v=s.v;if(P.N&&!P.N.fin&&!s.c.ges)P.N.pisa(x,z,v,s.agach);huella(x,z,v,s.agach,izq)},retoca:(L,c,dt)=>po.haz(L,c,{da:ang(P.ay-c.g),ap:P.apE,arco:P.mano==='arco'?P.kA:0,tensa:P.te,piedra:P.mano==='piedra'?P.kA:0,tabla:P.kM,raya:P.raya,tea:P.kT,lleva:P.N?.j.arco&&P.mano==='arco'?1-P.kE:0})});P.ay=INI[2];P.apE=0;P.kA=0;P.kM=0;P.raya=0;P.kT=0;const lu=P.lu=lumbre({...M,VIE:M.VIE});lu.hoguera(...M.HOGUERA);canto(lu.H.children[1],{MA:{2:M.prep(new T.MeshStandardMaterial({vertexColors:true,roughness:.94}),'corro-n')}});lu.H.children[1].castShadow=false;const tb=P.tb=tablilla(M);tb.notas([['Él no ve.',['Te oye.']],...(cielo?[['El trueno',['tapa tus pasos.','Antes, el rayo.']],['El camino',['chapotea.']]]:[['El viento',['tapa tus pasos.','Míralo en la hierba.']]]),['Silba',['y vendrá. Dos veces.']],['«Nadie»',['Una sola vez.']],...(cielo?[]:[['Fuego',['Lo teme.']]])]);
 const cam=P.cam=camara(M.cam);cam.tapa=(x,z)=>{const g=P.N?.c;if(g){const e=(s.x-g.x)**2+(s.z-g.z)**2;if((x-g.x)**2+(z-g.z)**2<(e>7?5.3:e>3?2.7:0))return 2}for(const[a,b,R]of M.CIR)if((x-a)**2+(z-b)**2<(R+.22)**2)return true;return false};
 // ---- flechas y piedras: unas pocas, siempre las mismas ----
 P.mapa=false;const piF=Array.from({length:FLECHAS+1},()=>ar.flecha()),piC=Array.from({length:4},()=>ar.piedra());for(const o of[...piF,...piC]){o.visible=false;M.e.add(o)}const y1=V(0,1,0),z1=V(0,0,1),v1=V(),v2=V(),q1=new T.Quaternion(),qE=new T.Quaternion();
 // ---- lo que se puede usar: un brillo pequeño en el sitio ----
 const br=new T.Sprite(M.prep(new T.SpriteMaterial({map:halo(),color:'#ffdfae',transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,fog:false,depthTest:false}),'brillo'));br.scale.setScalar(.55);br.renderOrder=8;M.e.add(br);
 const go=P.go=golpes(M);
 // con tormenta: lo que tapa el agua y el trueno, dónde llueve (bajo el árbol, casi nada) y lo mojado que está cada uno
 const Q=cielo&&{tapa:()=>cielo.tapa(),trueno:()=>cielo.trueno,agua:(x,z)=>cielo.agua*alRaso(hypot(x-ARB[0],z-ARB[1]))};if(cielo){cielo.viste(so.o,[so.cuerpo,so.ropa]);cielo.viste(bi.o)}
 const mundo={alt,borde:M.borde,camino:M.camino,mata,VIE:M.VIE,ARB,CUR:M.CUR,CIR:M.CIR,piedras:M.piedras};
 P.empieza=(semilla=(Math.random()*1e6)|0,{sentado=false,...op}={})=>{const I=sentado?FUEGO:INI;P.N=ciego({mundo,semilla,ini:I,hoguera:M.HOGUERA,...(Q?{cielo:Q,dureza:1.15}:{}),...op});s.pon(...I);s.agach=false;s.c.vie=[2,1];Object.assign(P,{mano:'piedra',ap:0,te:0,apunta:false,sit:null,golpe:0,cae:0,kA:0,ay:I[2],apE:0,al:1.42,hom:.42,kE:0,coge:null,lanza:null,cy:undefined,fase0:0});P.mapa=false;P.va=null;P.lento=0;go.limpia();P.kM=P.raya=P.kT=0;P.oido=null;tb.olvida();tb.mira(I[0],I[1],52);P.tM=0;for(const o of[...piF,...piC])o.visible=false;arco.o.visible=true;for(let i=0;i<50;i++)s.paso(1/50,0,0,false,-99);bi.ve(true);cam.li=false;cam.yaw=PI-.03;cam.pit=.10;cam.dist=cam.d=4.1;if(sentado){s.c.haz('sienta',{alto:true,rumbo:I[2],desde:3.8});P.sit='sentado';P.sitio=I;s.paso(1/50,0,0,false,-99);P.al=.72;cam.yaw=M.cam.aspect<1?2.88:2.62;cam.pit=.13}return P.N};
 // ---- lo que hace el jugador con un toque ----
 const libre=()=>!s.c.ges&&P.N&&!P.N.fin&&P.N.j.caido<=0&&!P.sit;
 const TR=M.CIR.reduce((m,q)=>{const d=hypot(q[0]-mundo.ARB[0],q[1]-mundo.ARB[1]);return d<m[1]?[q,d]:m},[null,99])[0];
 // dónde se puede sentar: entre dos raíces, de espaldas al tronco
 const SITIOS=[[3.84,3.42],[.52,3.66],[2.79,3.62],[1.80,3.9]].map(([a,R])=>[TR[0]+sin(a)*R,TR[1]+cos(a)*R,a]);
 /** qué hay delante: arco, flecha, piedra o el árbol para sentarse */
 P.delante=()=>{if(!libre())return null;const k=P.N.aMano();if(k==='piedra'){const J=P.N.j,p=mundo.piedras.find(([x,z,r])=>hypot(J.x-x,J.z-z)<r+1);return{k,x:p[0],y:alt(p[0],p[1])+.3,z:p[1]}}if(k==='arco')return{k,x:P.N.arco.x,y:alt(P.N.arco.x,P.N.arco.z)+.7,z:P.N.arco.z};if(k==='flecha'){const p=P.N.puestas.find(p=>p.hay&&hypot(p.x-s.x,p.z-s.z)<1.3);if(p)return{k,x:p.x,y:alt(p.x,p.z)+.4,z:p.z}}
  if(k==='tea')return{k,x:P.N.tea.x,y:alt(P.N.tea.x,P.N.tea.z)+.3,z:P.N.tea.z};if(k==='fuego')return{k,x:P.N.hog.x,y:alt(P.N.hog.x,P.N.hog.z)+.5,z:P.N.hog.z};
  const h=P.N.c.hum;if((h==='ronda'||h==='muerto')&&hypot(P.N.c.x-s.x,P.N.c.z-s.z)>7){let b=null,m=3.2;for(const q of SITIOS){const d=hypot(s.x-q[0],s.z-q[1]);if(d<m){m=d;b=q}}if(b)return{k:'sienta',q:b,x:b[0],y:alt(b[0],b[1])+.45,z:b[1]}}return null};
 P.usa=()=>{if(P.sit==='sentado'){P.levanta();return'alza'}const o=P.delante();if(!o)return null;if(o.k==='sienta'){P.va={q:o.q,t:0};s.agach=false}
  else{s.c.haz('coge',{ritmo:1.25,rumbo:atan2(o.x-s.x,o.z-s.z)});P.coge={t:.62,k:o.k}}return o.k};
 P.levanta=()=>{if(P.sit!=='sentado')return;P.sit='alza';s.c.haz('alza');P.ev.push({t:'alza'})};
 P.agacha=v=>{if(P.sit||P.N?.fin)return;s.agach=v??!s.agach};
 /** saca o guarda la tablilla. El mundo sigue */
 P.saca=v=>{v??=!P.mapa;if(v===P.mapa||v&&!libre())return;P.mapa=v;if(v){P.antes=s.agach;P.tuvo=P.N.clava();s.agach=true;P.apunta=false;P.tM=0;P.raya=0;P.dibuja()}else{s.agach=P.antes;if(P.tuvo&&P.N.tea&&hypot(P.N.tea.x-s.x,P.N.tea.z-s.z)<1.4&&libre()){s.c.haz('coge',{ritmo:1.3,rumbo:atan2(P.N.tea.x-s.x,P.N.tea.z-s.z)});P.coge={t:.6,k:'tea'}}P.tuvo=false}P.ev.push({t:v?'saca':'guarda'})};
 P.dibuja=()=>tb.mapa({x:s.x,z:s.z,g:s.g,oido:P.oido,piedras:M.CIR});
 P.cambia=()=>{const J=P.N.j;if(P.mano==='piedra'&&J.arco)P.mano='arco';else P.mano='piedra';P.te=0};
 P.silba=()=>libre()||P.sit==='sentado'?P.N.silba():false;P.nadie=()=>P.N.nadie();
 P.puedeApuntar=()=>libre()&&(P.mano==='arco'?P.N.j.arco&&P.N.j.flechas>0:P.N.j.piedras>0);
 // ---- puntería: adonde mira el centro de la pantalla ----
 const rayo=()=>{M.cam.getWorldDirection(v1);const o=M.cam.position,C=P.N.c;let D=70;for(let q=1.5;q<70;q+=.35){const x=o.x+v1.x*q,y=o.y+v1.y*q,z=o.z+v1.z*q;if(y<alt(x,z)){D=q;break}if(P.N.c.hp>0&&hypot(x-C.x,z-C.z)<1.3&&y<alt(C.x,C.z)+4.6){D=q;break}}return P.blanco.copy(o).addScaledVector(v1,D)};
 // con qué velocidad sale para caer justo ahí
 const tiro=(o,b,v,alta)=>{const dx=b.x-o.x,dz=b.z-o.z,h=b.y-o.y,D=max(.5,hypot(dx,dz)),g=9.8;let t;if(alta){const vy=cl(3.2+D*.17,3.5,8.2),T_=(vy+sqrt(max(.01,vy*vy-2*g*h)))/g;const vh=min(D/T_,v);return[dx/D*vh,vy,dz/D*vh]}t=D/v;for(let i=0;i<3;i++){const vy=h/t+.5*g*t,vh=sqrt(max(4,v*v-vy*vy));t=D/vh}return[dx/t,h/t+.5*g*t,dz/t]};
 /** suelta: dispara o tira */
 P.suelta=()=>{if(!P.apunta)return false;P.apunta=false;if(!P.puedeApuntar())return false;const J=P.N.j;rayo();if(P.mano==='arco'){if(P.te<.55)return false;const o=v2.copy(enMano.position).addScaledVector(v1,.1),k=(1-P.te)*.05+(J.jadea?.03:.006),V_=tiro(o,P.blanco,lp(24,42,P.te));const r=()=>(Math.random()-.5)*2*k*hypot(...V_);P.N.dispara(o.x,o.y,o.z,V_[0]+r(),V_[1]+r(),V_[2]+r());P.te=0;P.sale=.35;P.ev.push({t:'suelta_arco'});return true}
  s.c.haz('tira',{ritmo:1.35,rumbo:P.ay});P.lanza={t:.50,b:P.blanco.clone()};return true};
 // ---- un cuadro. m = {ox,oz,corre,apunta} ----
 const halos=()=>{const J=P.N.j,o=!P.apunta&&P.delante();let k=0,p=o;/* el arco llama desde lejos, y una piedra del camino no lo apaga */if((!o||o.k==='piedra')&&P.N.arco.hay&&(!o||hypot(P.N.arco.x-s.x,P.N.arco.z-s.z)<16)){const d=hypot(P.N.arco.x-s.x,P.N.arco.z-s.z);if(d<16||P.luce){p={x:P.N.arco.x,y:alt(P.N.arco.x,P.N.arco.z)+.75,z:P.N.arco.z};k=P.luce?.85:.95*ss(17,13,d)}}else if(o)k=.75;/* sin flechas, las caídas llaman desde lejos */else if(J.arco&&J.flechas<2&&!P.apunta){let m=26;for(const q of P.N.puestas){const d=hypot(q.x-s.x,q.z-s.z);if(q.hay&&d<m){m=d;p={x:q.x,y:alt(q.x,q.z)+.35,z:q.z}}}if(p)k=.9*ss(26,20,m)}br.material.opacity+=(k*(.8+.2*sin(P.N.t*3.2))-br.material.opacity)*.12;if(p){br.position.set(p.x,p.y,p.z);/* de lejos, más grande, para que se lea igual */br.scale.setScalar(k&&!P.luce?.60+.095*min(16,hypot(p.x-M.cam.position.x,p.z-M.cam.position.z)):.55)}};
 /** él ocupa sitio: vivo, un corro alrededor; caído, todo el cuerpo. Empuja al soldado hacia fuera sin meterlo en una roca */
 const hueco=dt=>{const C=P.N.c,c=s.c,L=C.hum==='muerto'||C.acto==='cae'&&C.at>2.4?['cad','col2','cab','musL','musR','panL','panR'].map(h=>{const q=bi.donde(h,null,v1);return[q.x,q.z,h==='col2'||h==='cad'?.95:.6]}):C.acto==='despena'?[]:[[C.x,C.z,1.12]];
  for(const[x,z,R]of L){const dx=c.x-x,dz=c.z-z,d=hypot(dx,dz);if(d>=R||d<1e-3)continue;const k=min(R-d,4.5*dt)/d;for(const g of[0,.8,-.8]){const X=c.x+(dx*cos(g)+dz*sin(g))*k,Z=c.z+(dz*cos(g)-dx*sin(g))*k;if(!M.ob.ocupa(X,Z)&&!M.ob.fuera(X,Z)){c.x=X;c.z=Z;c.sx=X;c.sz=Z;break}}}};
 P.vive=(dt,m={})=>{/* un flechazo en la cara para el tiempo un instante */if(P.lento>0){P.lento-=dt;dt*=.2}const N=P.N,J_=N.j,C=N.c,c=s.c;const mueve=hypot(m.ox||0,m.oz||0)>.05;
  // va a su sitio por su pie, se vuelve y se sienta
  if(P.va){const q=P.va.q,d=hypot(q[0]+sin(q[2])*.25-s.x,q[1]+cos(q[2])*.25-s.z);P.va.t+=dt;if(mueve||P.va.t>5||!libre())P.va=null;else if(d<.3||P.va.t>3&&d<.7){P.va=null;P.sit='baja';P.sitio=q;P.N.clava(q[2]+PI*.15);c.haz('sienta',{alto:true,rumbo:q[2],ritmo:1.05});P.ev.push({t:'sienta'})}else m={ox:(q[0]+sin(q[2])*.25-s.x)/d,oz:(q[1]+cos(q[2])*.25-s.z)/d}}
  // sentado: se levanta en cuanto quiere andar
  if(P.sit){const t=c.ges?.t??99;if(P.sit==='baja'){const k=1-exp(-dt*2.2);c.x+=(P.sitio[0]-c.x)*k;c.z+=(P.sitio[1]-c.z)*k;c.sx=c.x;c.sz=c.z;if(t>3.6)P.sit='sentado';if(!P.libre_)cam.yaw+=ang(P.sitio[2]+PI-.62-cam.yaw)*(1-exp(-dt*1.1))}else if(P.sit==='sentado'){if(mueve||N.c.hum==='furia'&&hypot(C.x-s.x,C.z-s.z)<14)P.levanta()}else if(!c.ges)P.sit=null}
  // caído
  if(J_.empuja&&J_.empuja.t>0){const E=J_.empuja,k=E.v*dt*ss(0,.5,E.t),q=M.ob;E.t-=dt;const X=c.x+sin(E.a)*k,Z=c.z+cos(E.a)*k;if(!q.ocupa(X,Z)&&!q.fuera(X,Z)){c.x=X;c.z=Z;c.sx=X;c.sz=Z}}
  if(P.cae===1&&J_.caido<1.85&&N.fin!=='muere'){P.cae=2;c.haz('levanta',{ritmo:2.1,desde:1.0})}if(P.cae===2&&!c.ges)P.cae=0;
  // coger y tirar: la mano llega un poco después
  if(P.coge&&(P.coge.t-=dt)<=0){const k=N.coge(P.coge.k);P.coge=null;if(k==='arco'){P.mano='arco'}if(k)P.ev.push({t:'cogido',k})}
  if(P.lanza&&(P.lanza.t-=dt)<=0){const o=mano('R',v2);const V_=tiro(o,P.lanza.b,17,true);N.tira(o.x,o.y,o.z,...V_);P.lanza=null}
  // apuntar: se queda quieto y de perfil
  if(m.apunta&&!P.apunta&&P.puedeApuntar()){P.apunta=true;P.te=0;if(P.mano==='arco')N.clava()}else if(!m.apunta&&P.apunta)P.suelta();if(P.apunta&&!P.puedeApuntar())P.apunta=false;P.sale=max(0,(P.sale||0)-dt);
  {const k=P.apunta||P.sale>0?1:0;P.kA+=(k-P.kA)*(1-exp(-dt*(k?9:6)));if(P.kA<.004)P.kA=0;if(P.apunta){P.te=min(1,P.te+dt/.95);rayo();const o=c.X,hx=c.x+o[12*0+0],hy=c.ys+1.42;P.ay=atan2(P.blanco.x-c.x,P.blanco.z-c.z);P.apE+=(atan2(P.blanco.y-hy,hypot(P.blanco.x-c.x,P.blanco.z-c.z))-P.apE)*(1-exp(-dt*14))}}
  s.encara=P.apunta?P.ay-(P.mano==='arco'?.75:.25):null;const quieto=P.apunta||P.sit||c.ges||J_.caido>0||N.fin==='muere';const corre=N.puede.correr()&&!quieto?(m.corre===2&&!N.puede.esprintar()?true:m.corre):false;if(corre&&mueve&&P.mapa&&!s.baja)P.saca(false);
  // lo que ve y lo que oye va a la cera
  if((P.tv=(P.tv||0)-dt)<0){P.tv=.4;tb.mira(s.x,s.z,s.agach?34:46)}if(C.v>.3&&hypot(C.x-s.x,C.z-s.z)<34||C.acto==='ruge'||C.acto==='pregunta')P.oido={x:C.x,z:C.z};
  P.kT+=((J_.tea>0?1:0)-P.kT)*(1-exp(-dt*7));if(P.kT<.004)P.kT=0;
  P.kM+=((P.mapa?1:0)-P.kM)*(1-exp(-dt*6));if(P.kM<.003)P.kM=0;if(P.mapa){P.tM+=dt;P.raya=P.tM>1.1&&P.tM<2.3?P.tM-1.1+.01:0;if((P.tD=(P.tD||0)-dt)<0){P.tD=.5;P.dibuja()}}else P.raya=0;
  {const k=1.4+5.2*M.racha(s.x,s.z)+3*N.frente(s.x,s.z);P.tr+=(k-P.tr)*(1-exp(-dt*3));c.vie=[M.VIE[0]*P.tr,M.VIE[1]*P.tr]}
  // de noche, lejos del fuego y quieto, se frota los brazos
  s.frio=J_.tea>0?0:.8*ss(4,11,hypot(s.x-M.HOGUERA[0],s.z-M.HOGUERA[1]));
  s.mira=P.apunta?null:cam.yaw;s.alto=cam.pit-.17;s.quiere=!!m.corre;/* lo que piden las manos, llegue o no el aliento */for(let n=max(1,Math.ceil(dt/.034)),i=0;i<n;i++)s.paso(dt/n,quieto?0:m.ox||0,quieto?0:m.oz||0,corre,-99);if(!P.sit&&J_.caido<=0&&N.fin!=='muere')hueco(dt);
  // lo que se hizo entre dos cuadros (silbar, contestar) también se cuenta
  const an=N.suc.splice(0);N.paso(dt,{x:s.x,z:s.z,g:s.g,v:c.ges?0:s.v,agach:s.agach});const su=an.concat(N.suc.splice(0));P.ev.push(...su);
  for(const q of su)if(q.t==='herida'){P.sit=P.coge=P.lanza=null;P.apunta=false;P.mapa=false;P.cae=1;s.agach=false;c.haz('cae',{ritmo:1.55,alto:true,rumbo:q.a+PI});P.golpe=1}else if(q.t==='impacto')P.golpe=max(P.golpe,.7*ss(22,4,hypot(q.x-s.x,q.z-s.z)));else if(q.t==='golpe')P.golpe=max(P.golpe,.6*ss(20,3,hypot(q.x-s.x,q.z-s.z)));else if(q.t==='ruge')P.golpe=max(P.golpe,.35*ss(40,6,hypot(C.x-s.x,C.z-s.z)));
  for(const q of su)salta(q);
  // ---- él ----
  {const y=min(alt(C.x,C.z),alt(C.x+sin(C.g)*.6,C.z+cos(C.g)*.6)+.12,alt(C.x-sin(C.g)*.6,C.z-cos(C.g)*.6)+.12),gesto=C.acto&&!/oye|pregunta|nadie/.test(C.acto)||C.hum==='muerto',cl_=C.hum==='muerto'||C.acto==='despena'?'cae':C.clip==='quema'&&!bi.D.clips.quema?'herido':C.clip;P.cy=P.cy===undefined?y:lp(P.cy,y,1-exp(-dt*8));bi.pon(dt,cl_,{v:C.v,t:C.hum==='muerto'?9:C.acto==='despena'?min(1.4,C.at*.9):gesto?C.at:null,x:C.x,y:P.cy+(C.y0||0),z:C.z,g:C.g,funde:C.clip==='manotazo'||C.clip==='herido'?.14:.30});
   // sus pasos se notan en el suelo
   if(/anda|tantea|corre/.test(C.clip)&&C.v>.15&&(bi.fase<P.fase0||bi.fase>=.5&&P.fase0<.5)){P.ev.push({t:'pisada',x:C.x,z:C.z,v:C.v,calla:C.calla});go.suelo(C.x+sin(C.g)*.3,C.z+cos(C.g)*.3,{n:C.v>3?9:C.calla?0:4,r:.35,f:C.v>3?.9:.4,h:C.v>3?.8:.3});P.golpe=max(P.golpe,(C.calla?.3:1)*(.10+.10*C.v/4)*ss(24,3,hypot(C.x-s.x,C.z-s.z)))}P.fase0=bi.fase}
  // ---- viento y ruido, en la hierba ----
  if(cielo&&M.vestuario)M.vestuario.piel.un.moj.value=cielo.mojado*.9;M.W.fr.value.set(N.viento.s,N.viento.f);{const o=N.ondas,n=o.length;for(let i=0;i<5;i++){const q=o[n-1-i],w=M.W.on.value[i];if(q){const u=(N.t-q.t)/(.35+q.R*.045);w.set(q.x,q.z,q.R,u<1?u:0)}else w.set(0,0,0,0)}}
  so.viste(c,s.tela);
  // ---- la tablilla, delante del pecho ----
  tb.abre(P.kM>.15?ss(.35,1,P.kM):0);tb.o.visible=P.kM>.15;if(tb.o.visible&&po.tb){const{ce,d,u,n}=po.tb,g=s.g,co=cos(g),si=sin(g),r=v=>V(v[0]*co+v[2]*si,v[1],v[2]*co-v[0]*si),D_=r(d),U_=r(u),N_=r(n);tb.o.position.copy(r(ce)).add(V(c.x,c.ys-.008,c.z));tb.o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(D_,U_,N_));P.tbN=N_;P.tbD=D_;const ra=P.raya;tb.punzon.visible=ra>0;if(ra>0){tb.punzon.position.set(.085+.03*sin(ra*9),-.02+.03*sin(ra*13),.001);tb.punzon.rotation.set(.75,0,-.5)}}
  // ---- lo que lleva en la mano ----
  {const m=so.mano,A=P.mano==='arco';m.L.agarra=J_.tea>0||A&&J_.arco||P.kM>.2?1:0;m.R.agarra=!A&&P.kA>.25&&J_.piedras>0||A&&P.te>.02||P.kM>.2?.9:0;/* cuanto más cerca lo tiene, más tensos los dedos */P.mie=(P.mie||0)+((C.hum==='muerto'||N.fin?0:.9*ss(15,4,hypot(C.x-s.x,C.z-s.z)))-(P.mie||0))*(1-exp(-dt*2));m.L.nervio=m.R.nervio=P.mie}
  {const hay=J_.arco,k=P.mano==='arco'?P.kA:0;arco.o.visible=true;P.kE+=((P.mano==='arco'?0:1)-P.kE)*(1-exp(-dt*7));if(!hay){const A=N.arco;arco.o.position.set(A.x,alt(A.x,A.z)+.60,A.z);arco.o.rotation.set(.16,-1.2,.10);arco.tensa(0)}else{const w=mano('L',v1.clone());aim(w,k);if(P.kE>.01){// a la espalda
     const g=c.G,j=J.spine02,o=[0,0,0],K=ss(0,1,P.kE);qrot(o,0,g,j*4,-.02,.02,-.31);arco.o.position.lerp(v2.set(c.x+c.X[j*3]+o[0],c.ys+c.X[j*3+1]+o[1],c.z+c.X[j*3+2]+o[2]),K);arco.o.position.y+=.22*sin(K*PI);arco.o.quaternion.slerp(qE.set(g[j*4],g[j*4+1],g[j*4+2],g[j*4+3]).multiply(q1.setFromEuler(new T.Euler(0,PI,.75))),K);arco.tensa(0)}}
   china.visible=P.mano==='piedra'&&P.kA>.3&&J_.piedras>0||!!P.lanza;if(china.visible)china.position.copy(mano('R',v2))}
  // ---- la antorcha: en la mano izquierda o clavada en el suelo ----
  {const A=lu.A,q=J_.tea>0?J_.tea:N.tea?N.tea.q:0,g=s.g;if(J_.tea>0){const w=mano('L',v2);A.position.copy(w);const u=V(sin(g)*.34+cos(g)*.10,1,cos(g)*.34-sin(g)*.10).normalize();q1.setFromUnitVectors(y1,u);A.quaternion.slerp(q1,1-exp(-dt*14))}else if(N.tea){A.position.set(N.tea.x,alt(N.tea.x,N.tea.z)+.02,N.tea.z);A.quaternion.setFromAxisAngle(z1,.09)}
   lu.pon(N.t,{rh:max(N.frente(...M.HOGUERA),Q?.35+.4*Q.tapa():0),ra:max(N.frente(s.x,s.z),Q?.8*Q.tapa():0),queda:Q?llama(Q.agua(...M.HOGUERA)):1,q,vx:J_.tea>0?s.c.vx:0,vz:J_.tea>0?s.c.vz:0})}
  // ---- lo que vuela y lo que quedó clavado ----
  {let f=0,p=0;roca.visible=false;if(C.acto==='coge_roca'||C.acto==='lanza'&&!C.hecho){const A=bi.D.ind.a[C.acto],i=min(A.roca.length-1,Math.floor(C.at*A.fps));if(C.acto==='lanza'||i>=A.roca_desde){const q=A.roca[i];roca.visible=true;roca.position.set(...q).applyMatrix4(bi.o.matrixWorld)}}
   for(const q of N.vola){if(q.tipo==='roca'){roca.visible=true;roca.position.set(q.x,q.y,q.z);roca.rotation.x+=dt*5;continue}const o=q.tipo==='flecha'?piF[f++]:piC[p++];if(!o)continue;o.visible=true;
     if(q.fin==='clavada'){if(!q.pega){q.pega=1;q.h=q.en==='cabeza'?'cab':'col2';const i=bi.D.hueso(q.h);const m=new T.Matrix4(),z=bi.Mz,k=i*12;m.set(z[k],z[k+1],z[k+2],z[k+3],z[k+4],z[k+5],z[k+6],z[k+7],z[k+8],z[k+9],z[k+10],z[k+11],0,0,0,1).premultiply(bi.o.matrixWorld);o.position.set(q.x,q.y,q.z);o.quaternion.setFromUnitVectors(z1,v1.set(q.vx,q.vy,q.vz).normalize());o.position.addScaledVector(v1,-.45);o.updateMatrix();q.rel=m.invert().multiply(o.matrix)}
      const k=bi.D.hueso(q.h)*12,z=bi.Mz,m=new T.Matrix4().set(z[k],z[k+1],z[k+2],z[k+3],z[k+4],z[k+5],z[k+6],z[k+7],z[k+8],z[k+9],z[k+10],z[k+11],0,0,0,1).premultiply(bi.o.matrixWorld).multiply(q.rel);m.decompose(o.position,o.quaternion,v2)}
     else{o.position.set(q.x,q.y,q.z);if(q.tipo==='flecha'){o.quaternion.setFromUnitVectors(z1,v1.set(q.vx,q.vy,q.vz).normalize());o.position.addScaledVector(v1,-.6)}}}
   for(const q of N.puestas)if(q.hay){const o=piF[f++];if(!o)break;o.visible=true;o.position.set(q.x,alt(q.x,q.z)+.55,q.z);o.quaternion.setFromUnitVectors(z1,v1.set(.25,-1,.15).normalize())}
   for(;f<piF.length;f++)piF[f].visible=false;for(;p<piC.length;p++)piC[p].visible=false}
  halos();go.paso(dt);if(M.mando){/* la luna no deslumbra a través de él */const c=P.N.c,h=bi.donde('cab',null,v1),g=alt(c.x,c.z),A=max(.6,(h.y-g)/2);M.mando.bulto=[(c.x+h.x)/2,g+A,(c.z+h.z)/2,.95,A+.35]}
  // ---- cámara: baja con él, y al apuntar se acerca al hombro ----
  {const k=1-exp(-dt*5),ap=P.apunta||P.kA>.5;P.al+=((P.sit&&P.sit!=='alza'?.72:P.cae?.7:s.agach?.92:1.42)-P.al)*k;cam.hom=P.hom+=((ap?.62:.42)-P.hom)*k;P.zoom=(P.zoom??1)+((ap?.52:s.agach?.88:1)-(P.zoom??1))*k;const d0=cam.dist;cam.dist=d0*P.zoom;cam.pon(dt,s,-99,P.al);cam.dist=d0;const fv=(M.cam.aspect<1?62:50)*(ap?.80:1);if(abs(P.fov-fv)>.05){P.fov+=(fv-P.fov)*k;M.cam.fov=P.fov;M.cam.updateProjectionMatrix()}
   P.golpe=max(0,P.golpe-dt*1.5);const g=P.golpe**2*.35;if(g>1e-4){const t=N.t*31;M.cam.position.x+=sin(t*1.3)*g*.5;M.cam.position.y+=sin(t*1.7+1)*g*.5;M.cam.rotation.z+=sin(t*1.1+2)*g*.10}}
  // con la tablilla abierta, la cámara se asoma por encima del hombro: se lee la cera y detrás se sigue viendo la noche
  if(P.kM>.02&&P.tbN){const k=ss(.05,1,P.kM),v=M.cam.aspect<1,q=M.cam.quaternion.clone(),p=M.cam.position.clone(),ce=tb.o.position,N_=P.tbN,D_=P.tbD,U_=V().crossVectors(N_,D_),z=V().addScaledVector(N_,v?.82:.54).addScaledVector(D_,v?.10:.12).addScaledVector(U_,v?.22:.12),c=V().copy(ce).addScaledVector(U_,v?.10:.045).addScaledVector(D_,v?0:.02);/* lo que queda entre el ojo y la cera (el casco) no se dibuja */{const n=lp(.12,v?.64:.40,k);if(Math.abs(M.cam.near-n)>.004){M.cam.near=n;M.cam.updateProjectionMatrix()}}M.cam.position.copy(ce).add(z);M.cam.up.copy(U_).lerp(y1,.35).normalize();M.cam.lookAt(c);M.cam.up.set(0,1,0);M.cam.position.lerp(p,1-k);M.cam.quaternion.slerp(q,1-k)}else if(M.cam.near!==.12){M.cam.near=.12;M.cam.updateProjectionMatrix()}
  {const v=so.o.visible=cam.d>.8;if(!v){enMano.visible=china.visible=false;if(P.N.j.arco)arco.o.visible=false}}const ev=P.ev;P.ev=[];return ev};
 /** lo que cada golpe levanta */
 const salta=q=>{const t=q.t,C=P.N.c;if(t==='diana'){go.gotas(q.x,q.y,q.z,q.vx,q.vz,q.fuerte?26:9);P.lento=q.fuerte?.26:.08;P.golpe=max(P.golpe,q.fuerte?.42:.2)}else if(t==='arranca')go.gotas(q.x,q.y,q.z,-sin(C.g),-cos(C.g),12);
  else if(t==='golpe'){const f=q.n==='machaca';go.suelo(q.x,q.z,f?{n:26,r:.8,f:1.7,h:1.2}:{n:9,r:1.1,f:.9,h:2})}else if(t==='impacto')go.suelo(q.x,q.z,{n:34,r:.9,f:2.1,h:1});else if(t==='herida')go.tras(.42,()=>go.suelo(s.x,s.z,{n:12,r:.6,f:.8}));
  else if(t==='piedra'||t==='clava'||t==='cae_flecha')go.suelo(q.x,q.z,{n:t==='piedra'?5:3,r:.08,f:.5});else if(t==='fin'&&q.f==='mata')go.tras(2.62,()=>{for(const h of['cad','col2','cab','panL','panR']){const p=bi.donde(h,null,v1);go.suelo(p.x,p.z,{n:13,r:.8,f:1.5,h:.9})}P.golpe=max(P.golpe,.8)})};
 /** sitio de la mano en el mundo */
 const mano=(l,o)=>{if(so.puño)return so.puño(l,o);const c=s.c,j=J['wrist.'+l],E=B.E.C,a=J['lowerarm01.'+l],q=[0,0,0],d=[E[j*3]-E[a*3],E[j*3+1]-E[a*3+1],E[j*3+2]-E[a*3+2]],l_=hypot(...d);qrot(q,0,c.G,j*4,d[0]/l_*.075,d[1]/l_*.075,d[2]/l_*.075);return o.set(c.x+c.X[j*3]+q[0],c.ys-.008+c.X[j*3+1]+q[1],c.z+c.X[j*3+2]+q[2])};
 // el arco en la mano: colgando a un lado o alzado hacia el blanco
 const mA=new T.Matrix4(),qA=new T.Quaternion(),qB=new T.Quaternion();const aim=(w,k)=>{const g=s.c.g,d=V(sin(P.ay)*cos(P.apE),sin(P.apE),cos(P.ay)*cos(P.apE)),x=V().crossVectors(y1,d).normalize(),y=V().crossVectors(d,x);y.addScaledVector(x,-.16).normalize();x.crossVectors(y,d).normalize();mA.makeBasis(x,y,d);qB.setFromRotationMatrix(mA);
  {const f=V(sin(g),0,cos(g)),l=V(cos(g),0,-sin(g)),y=f.clone().multiplyScalar(.93).addScaledVector(y1,-.30).addScaledVector(l,.10).normalize(),z=V().crossVectors(l,y).normalize(),x=V().crossVectors(y,z).normalize();mA.makeBasis(x,y,z);qA.setFromRotationMatrix(mA)}
  arco.o.quaternion.copy(qA).slerp(qB,ss(0,.8,k));arco.o.position.copy(w);const nz=arco.tensa(P.apunta?P.te*ss(.3,.9,k):0);enMano.visible=P.apunta&&k>.35&&P.N.j.flechas>0;if(enMano.visible){enMano.position.set(0,.012,nz).applyQuaternion(arco.o.quaternion).add(w);enMano.quaternion.copy(arco.o.quaternion)}};
 P.aire=()=>P.N.j.aire/P.N.AIR;return P}
function halo(){const n=64,a=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const r=hypot(i-31.5,j-31.5)/31.5,v=255*(max(0,1-r)**3*.55+max(0,1-r*4)**2*.6+max(0,1-abs(i-31.5)/2.2)*max(0,1-abs(j-31.5)/30)**2*.25+max(0,1-abs(j-31.5)/2.2)*max(0,1-abs(i-31.5)/22)**2*.18),k=(j*n+i)*4;a[k]=a[k+1]=a[k+2]=255;a[k+3]=min(255,v)}const t=new T.DataTexture(a,n,n);t.needsUpdate=true;t.magFilter=t.minFilter=T.LinearFilter;return t}
