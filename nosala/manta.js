// La capa es el inventario: se arrodilla, se la quita, la echa al suelo y encima están sus cosas. No para el mundo, y no hay ventanas ni casillas: se tocan las cosas.
//   const mt=manta({M,s,so,po,ob,bolsa,piso,di,son,PZ,vibra,pon}); mt.abre() · mt.cierra() · mt.toque(px,py) → qué ha pasado o null · mt.paso(dt) · mt.camara(dt) después de colocar la cámara
// Con PZ (piezas.js), dos cosas que casan se trabajan con las manos: obrador.js toma el mando, y lo que no se usa sigue aquí encima, para cogerlo. mt.trabaja() y mt.dedo(…) son suyos. pon(nombre,{vol,tono}) = sonido con tono. bolsa.E.mano = lo que se lleva en la mano (lo último que se hizo, o la herramienta que se toca dos veces)
// La tela del suelo es la misma malla que la de la espalda: mientras está quitada, los hilos los mueve esto y no capa.js. Por eso no hay salto al quitársela ni al ponérsela.
import * as T from 'three';import {cl,ss,lp} from './terreno.js';import {W,H,LARGO} from './capa.js';import {J} from './cuerpo.js';import {COSAS,ordena,mide,bulto,pisan,TUMBA,diestra} from './cosas.js';import {faena} from './oficio.js';import {obrador} from './obrador.js';import {alCuerpo,alMundo} from './pose-dia.js';
const {sin,cos,PI,max,min,abs,hypot,sqrt,exp}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),N=W*H,LEJOS=.94,AN=.98,FO=1.0;
const curva=(L,t)=>{let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const a=L[i],b=L[i+1],p=L[max(0,i-1)],n=L[min(L.length-1,i+2)],u=cl((t-a[0])/(b[0]-a[0]));return[1,2,3].map(k=>.5*(2*a[k]+(b[k]-p[k])*u+(2*p[k]-5*a[k]+4*b[k]-n[k])*u*u+(3*a[k]-p[k]-3*b[k]+n[k])*u*u*u))};
// por dónde van las manos (la izquierda; la derecha, al revés): al cuello, por encima de la cabeza, y adelante con un latigazo
const ECHA=[[0,.20,.60,.22],[.42,.105,1.00,.13],[.72,.12,1.00,.10],[.92,.23,1.33,.06],[1.12,.35,1.32,.36],[1.34,.43,.90,.56],[1.50,.45,.99,.52],[1.95,.43,.24,.52],[2.15,.40,.22,.50]],T_AB=2.55,SUEL=.70;
const COGE_=[[0,.30,.40,.45],[.34,.43,.13,.60],[.62,.30,.42,.50],[.90,.13,.62,.40],[1.12,.14,.98,.30],[1.34,.17,1.20,.05],[1.52,.12,1.02,.08],[1.75,.12,1.00,.10]],T_CE=2.05,PONE=1.36;
export function manta({M,s,so,po,ob,bolsa:B,piso,di=()=>{},son=()=>{},br=null,PZ=null,vibra=()=>{},pon=null}){const c=s.c,te=s.tela,P=te.P,Q=new Float32Array(N*3),D=new Float32Array(N*3),D0=new Float32Array(N*3),OF=new Float32Array(N*3),YP=new Float32Array(49),paso0=te.paso.bind(te),pinta0=te.pinta.bind(te);
 const m={est:'nada',t:0,k:0,sel:null,acto:null,cur:[0,0],usaCur:false,items:new Map(),g:0,x:0,z:0,ev:[]};let of=0,tv=0;
 // de la tela al mundo: x a su izquierda, z hacia fuera, desde el centro
 const mun=(x,z)=>{const q=sin(m.g),k=cos(m.g);return[m.x+x*k+z*q,m.z-x*q+z*k]};
 const alto=(x,z)=>{// lo que mide el suelo de verdad bajo la tela: siete por siete puntos y entre medias se reparte
  const u=cl((x/1.24+.5))*6,v=cl((z/1.24+.5))*6,i=min(5,u|0),j=min(5,v|0),f=u-i,g=v-j;return lp(lp(YP[j*7+i],YP[j*7+i+1],f),lp(YP[(j+1)*7+i],YP[(j+1)*7+i+1],f),g)};
 const sitio=()=>{m.g=c.g;m.x=c.x+sin(m.g)*LEJOS;m.z=c.z+cos(m.g)*LEJOS;for(let j=0;j<7;j++)for(let i=0;i<7;i++){const[x,z]=mun((i/6-.5)*1.24,(j/6-.5)*1.24);YP[j*7+i]=piso(x,z)}
  // cómo queda en el suelo: no del todo estirada, con los dobleces de haber ido puesta
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=i/(W-1)-.5,v=j/(H-1),a=(j*W+i)*3,bo=max(abs(u)*2,abs(v*2-1)),x=u*lp(AN*.94,AN*1.06,v)*(1+.030*sin(v*8+1))+.010*sin(v*17),z=(v-.5)*FO*(1+.022*sin(u*11))+.012*sin(u*19+1),[X,Z]=mun(x,z);
   const h=.030+.0150*sin(u*17+v*4.4+1.1*sin(v*5))*(.45+.55*bo)+.0085*sin(v*14-u*8+1+sin(u*9))+.022*ss(.86,1,bo)*(.5+.5*sin(u*9+v*14))+.010*exp(-(((u+.04*sin(v*6))/.03)**2));D0[a]=X;D0[a+1]=alto(x,z)+h;D0[a+2]=Z}};
 const mano=(L,t)=>{const o=curva(L,t);return[o,[-o[0],o[1],o[2]]]};
 // un paso de la tela suelta. fila = sitio de los hilos de arriba (o null); guia = cuánto tira de cada hilo hacia D
 const tela=(dt,fila,guia,esc)=>{const n=max(1,min(6,Math.ceil(dt/.011))),h=dt/n,cx=c.x,cy=c.ys,cz=c.z,X=c.X,hd=[cx+X[18],cy+X[19]+.07,cz+X[20]],pe=[cx+X[9],cy+X[10]-.06,cz+X[11]],rw=M.racha(m.x,m.z)*2.2+.5,vx=M.VIE[0]*rw,vz=M.VIE[1]*rw;
  const un=(a,b,l,k,fl=k)=>{const x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],L=sqrt(x*x+y*y+z*z)||1e-6,d=(L-l)/L*(L<l?fl:k)*.5;P[a]+=x*d;P[a+1]+=y*d;P[a+2]+=z*d;P[b]-=x*d;P[b+1]-=y*d;P[b+2]-=z*d};
  for(let q=0;q<n;q++){for(let a=0;a<N*3;a+=3){let dx=(P[a]-Q[a])*.985,dy=(P[a+1]-Q[a+1])*.985,dz=(P[a+2]-Q[a+2])*.985;const l=sqrt(dx*dx+dy*dy+dz*dz),mx=9*h;if(l>mx){const k=mx/l;dx*=k;dy*=k;dz*=k}Q[a]=P[a];Q[a+1]=P[a+1];Q[a+2]=P[a+2];const ai=min(.2,h*2.2);P[a]+=dx+(vx*h-dx)*ai;P[a+1]+=dy*(1-ai)-9.8*h*h;P[a+2]+=dz+(vz*h-dz)*ai}
   if(guia>0){const k=1-exp(-h*guia);for(let a=0;a<N*3;a++){P[a]+=(D[a]-P[a])*k;Q[a]+=(P[a]-Q[a])*k*.35}}
   const lj=j=>lp((.54+.16*(j/(H-1))**.8)*1.2,AN,esc)/(W-1),ly=lp(LARGO,FO,esc)/(H-1);for(let it=0;it<3;it++){for(let j=0;j<H;j++){const lx=lj(j);for(let i=0;i<W;i++){const a=(j*W+i)*3;if(i<W-1)un(a,a+3,lx,.9,.05);if(j<H-1)un(a,a+W*3,ly,.95,.12);if(i<W-1&&j<H-1){const d=hypot(lx,ly);un(a,a+W*3+3,d,.3,.04);un(a+3,a+W*3,d,.3,.04)}}}
    if(fila)for(let i=0;i<W;i++){const a=i*3;P[a]=fila[a];P[a+1]=fila[a+1];P[a+2]=fila[a+2]}
    // ni la cabeza ni el pecho la atraviesan
    for(let a=fila?W*3:0;a<N*3;a+=3)for(const[o,r]of[[hd,.165],[pe,.21]]){const x=P[a]-o[0],y=P[a+1]-o[1],z=P[a+2]-o[2],l=sqrt(x*x+y*y+z*z);if(l<r){const k=r/(l||1);P[a]=o[0]+x*k;P[a+1]=o[1]+y*k;P[a+2]=o[2]+z*k}}}
   for(let a=0;a<N*3;a+=3){const y=M.alt(P[a],P[a+2])+.02;if(P[a+1]<y){P[a+1]=y;Q[a]+=(P[a]-Q[a])*.6;Q[a+2]+=(P[a+2]-Q[a+2])*.6}}}};
 // la fila de arriba, colgada de las dos manos
 const cuelga=(ma,k)=>{const L=alMundo(c,ma[0]),R=alMundo(c,ma[1]),o=new Float32Array(W*3),d=hypot(L[0]-R[0],L[1]-R[1],L[2]-R[2]);for(let i=0;i<W;i++){const u=i/(W-1),b=4*u*(1-u),a=i*3,ca=max(0,.70-d)*.42*b;for(let q=0;q<3;q++)o[a+q]=lp(P[a+q],lp(R[q],L[q],u)-(q===1?ca:0),k)}return o};
 // ---- las cosas encima ----
 const firma=o=>o.k+'|'+Math.round((o.q??-1)*4)+'|'+Math.round((o.nu??1)*4)+(o.o?'|'+[o.o.c,o.o.pos,o.o.at,Math.round(o.o.vu*4),Math.round(o.o.ti*8),Math.round(o.o.te*2),Math.round((o.o.br||0)*5)]:''),dibuja=o=>PZ?.tiene(o.k)?PZ.haz(o.k,o.i,{...o.o,...(o.vi!==undefined?{vi:o.vi}:{}),q:o.q,gr:o.gr??o.o?.gr,filo:o.filo??o.o?.filo,nucleo:o.nu}):ob.haz_(o.k,o.i),limpia=h=>{M.e.remove(h.o);h.fuera?.()};
 const nuevo=(o,p)=>{const h=dibuja(o),q={o,h,fi:firma(o),g:h.o,k:o.k,p:V(...p),d:V(...p),r:0,rd:0,e:.6,ed:1,al:0,sale:0,ini:null,mano:null,fa:o.i*2.4};M.e.add(h.o);h.o.visible=false;m.items.set(o.i,q);return q},borra=i=>{const q=m.items.get(i);if(q){limpia(q.h);m.items.delete(i)}};
 const coloca=()=>{const R=ordena(B.lista,{ancho:AN-.06,fondo:FO});for(const o of B.lista){const q=m.items.get(o.i);if(!q)continue;const[x,z,r,y]=R[o.i];q.sl=[x,z,y];q.rd=r}};
 // lo nuevo se pone en un hueco, sin mover lo demás; si no lo hay, se ordena todo
 const hueco=(o,cerca)=>{const an=AN-.05,w=mide(o).w,otros=[...m.items.values()].filter(q=>q.sl&&q.o!==o&&B.da(q.o.i)).map(q=>[bulto(q.o,q.rd),q.sl]);let mj=1e9,b=null;for(let v=0;v<150;v++){const r=(v%3-1)*.35+(cerca&&v<3?cerca[2]:TUMBA(o.k)),C=bulto(o,r),ex=C.R+max(...C.L.map(p=>abs(p[0]))),ez=C.R+max(...C.L.map(p=>abs(p[1]))),lx=max(0,an/2-ex),lz=max(0,FO/2-.02-ez),h=v*.7548777,k=v*.5698403,x=cerca&&v<3?max(-lx,min(lx,cerca[0])):lx*(2*(h-(h|0))-1),z=cerca&&v<3?max(-lz,min(lz,cerca[1])):lz*(2*(k-(k|0))-1);let p=-9;for(const[c,s]of otros)p=max(p,pisan(c,s,C,[x,z])[0]);const n=max(0,p+.012)*9+(cerca?hypot(x-cerca[0],z-cerca[1])*.12:abs(z)*.05+max(0,x*diestra(o.k))*.25);if(n<mj){mj=n;b=[x,z,r,p]}}return b&&b[3]<.004?b:null};
 const manosEn=()=>alMundo(c,[0,.60,.50]),boca=()=>{const X=c.X,g=c.g;return[c.x+X[18]+sin(g)*.13,c.ys+X[19]-.10,c.z+X[20]+cos(g)*.13]};
 const tY=(x,z)=>{// altura de la tela en ese punto
  const v=cl(z/FO+.5)*(H-1),u=cl(x/AN+.5)*(W-1),i=min(W-2,u|0),j=min(H-2,v|0),f=u-i,g=v-j,Y=(i,j)=>P[(j*W+i)*3+1];return lp(lp(Y(i,j),Y(i+1,j),f),lp(Y(i,j+1),Y(i+1,j+1),f),g)};
 Object.defineProperties(m,{abierta:{get:()=>m.est!=='nada'},lista:{get:()=>m.est==='puesta'}});
 Object.assign(m,{
  abre(){if(m.est!=='nada'||c.ges)return false;m.est='abre';m.t=0;m.sel=null;m.acto=null;m.cur=[0,-.1];m.usaCur=false;m.hizo={};for(const i of[...m.items.keys()])borra(i);s.agach=false;return true},
  cierra(){if(m.est!=='puesta')return false;if(om?.trabaja()){om.cierra();return false}if(PZ){B.recoge();for(const i of[...m.items.keys()])if(!B.da(i))borra(i)}m.est='cierra';m.t=0;m.sel=null;m.acto=null;m.hizo={};D.set(P);son('tela_posa');return true},
  /** el ratón mueve un brillo por la tela; devuelve si se lo queda */gira(dx,dy){if(!m.abierta)return false;if(om?.trabaja())return true;m.usaCur=true;m.cur[0]=cl(m.cur[0]+dx*1.25/max(.8,M.cam.aspect*.6),-.95,.95);m.cur[1]=cl(m.cur[1]-dy*1.7,-.95,.95);return true},
  /** sin poder coger el ratón, el brillo va donde está el cursor */cursor(px,py){if(!m.abierta)return false;m.usaCur=true;m.cur=[cl(px,-.97,.97),cl(py,-.97,.97)];return true},
  /** qué cosa hay bajo ese punto de la pantalla */bajo(px,py){const v=V(),as=M.cam.aspect;let b=null,mj=as<1?.125:.105;for(const q of m.items.values()){if(!q.g.visible||q.gasta||q.fuera)continue;const w=COSAS[q.k].w*.42,n=w>.2?4:w>.09?1:0;for(let i=-n;i<=n;i++){const x=n?i/n*w:0;v.set(q.p.x+cos(q.gi)*x,q.p.y+.03,q.p.z-sin(q.gi)*x).project(M.cam);const d=hypot((v.x-px)*as,v.y-py)*.5-(n===4?0:.022);if(d<mj){mj=d;b=q}}}return b},
  toque(px,py){if(om?.trabaja())return{t:'obra'};if(m.est!=='puesta'||m.acto)return m.abierta?{t:'espera'}:null;if(px===0&&py===0&&m.usaCur)[px,py]=m.cur;const q=m.bajo(px,py);
   if(!q){// en la tela, suelta lo que tenía; fuera, recoge
    const v=V(px,py,.5).unproject(M.cam).sub(M.cam.position).normalize(),o=M.cam.position,h=alto(0,0)+.03,t=(h-o.y)/(v.y||-1),X=o.x+v.x*t-m.x,Z=o.z+v.z*t-m.z,x=X*cos(m.g)-Z*sin(m.g),z=X*sin(m.g)+Z*cos(m.g);if(t>0&&abs(x)<AN/2+.02&&abs(z)<FO/2+.02){if(m.sel){m.sel=null;return{t:'suelta'}}return{t:'nada'}}m.cierra();return{t:'recoge'}}
   const k=COSAS[q.k];// lo que solo sirve para comer o beber, se come o se bebe al primer toque
   if(!m.sel&&(k.come||k.bebe)&&![...m.items.values()].some(o=>o!==q&&B.puede(q.o.i,o.o.i))){di(k.n);m.acto={t:0,que:k.bebe?'bebe':'come',a:q};return{t:k.bebe?'bebe':'come',k:q.k}}
   if(!m.sel){m.sel=q;di(k.n);son('coge',.5);return{t:'elige',k:q.k}}
   if(m.sel===q){if(k.come||k.bebe){m.acto={t:0,que:k.bebe?'bebe':'come',a:q};m.sel=null;return{t:k.bebe?'bebe':'come',k:q.k}}m.sel=null;/* la herramienta que se toca dos veces, a la mano */if(PZ&&/^(hacha|lanza|antorcha|arpon)$/.test(q.k)){B.E.mano=q.o.i;q.al=1.5;son('coge',.7);m.ev2=[{t:'mano',k:q.k}];return{t:'mano',k:q.k}}return{t:'suelta'}}
   if(om){const f=faena(m.sel.o,q.o);if(f&&!/abre|venda/.test(f.que)&&(om.cu[0]=(px+1)/2*innerWidth,om.cu[1]=(1-py)/2*innerHeight,om.abre(m.sel.o.i,q.o.i))){m.sel=null;return{t:'obra',k:f.que}}}
   const a=m.sel,r=B.puede(a.o.i,q.o.i);m.sel=null;const L=r?r.gasta.map(i=>m.items.get(i)):[a,q];if(r&&!L.includes(q))L.push(q);if(r&&!L.includes(a))L.push(a);m.acto={t:0,que:'junta',a,b:q,r,L};return r?{t:'junta',k:r.k}:{t:'no'}},
  paso(dt){tv+=dt;m.ev.length=0;m.k+=((m.est==='abre'&&m.t>.30||m.est==='puesta'||m.est==='cierra'&&m.t<.95?1:0)-m.k)*(1-exp(-dt*(m.est==='cierra'?4.2:3.4)));m.kb=(m.kb||0)+((m.acto&&m.acto.que!=='junta'&&m.acto.t<(m.acto.que==='bebe'?2.1:1.4)||m.cara?1:0)-(m.kb||0))*(1-exp(-dt*4.2));if(m.est==='nada'){if(m.k<.002)m.k=0;return m.ev}m.t+=dt;const o=po.pide,una=(n,t,f)=>{if(m.t>=t&&!m.hizo[n]){m.hizo[n]=1;f()}};o.vivo=m.est==='puesta'?9:22;
   if(m.est==='abre'){o.rodilla=1;const ma=mano(ECHA,m.t);o.L=ma[0];o.R=ma[1];o.cabeza=ss(1.2,2.2,m.t);una('sac',.80,()=>son('tela_sacude'));una('pos',1.72,()=>son('tela_posa'));
    una('cosas',1.86,()=>{for(const q of B.lista)nuevo(q,manosEn());coloca();let i=0;for(const q of m.items.values())q.sale=.05*i++});if(m.t>2.0){o.L=lpv(ma[0],[.27,.40,.50],ss(2.0,2.4,m.t));o.R=lpv(ma[1],[-.25,.42,.44],ss(2.0,2.4,m.t))}
    if(m.t>=T_AB){m.est='puesta';m.t=0}}
   else if(m.est==='puesta'){o.rodilla=1;if(!om?.trabaja()){o.cabeza=.9;o.L=[.27,.40,.50];o.R=[-.25,.42,.44]}}
   else{const ma=mano(COGE_,m.t);o.L=ma[0];o.R=ma[1];o.cabeza=ss(1.1,.4,m.t);o.rodilla=m.t<1.30?1:0;una('sac',.86,()=>son('tela_sacude',.7));una('fuera',.52,()=>{for(const i of[...m.items.keys()])borra(i)});if(m.t>1.62)o.L=o.R=null;if(m.t>=T_CE){m.est='nada';o.L=o.R=null;o.rodilla=o.cabeza=0;m.ev.push({t:'puesta'})}}
   actua(dt,o);if(om)for(const q of om.paso(dt))m.ev.push(q);if(m.ev2){m.ev.push(...m.ev2);m.ev2=null}mueve(dt);return m.ev},
  /** la cámara se asoma por encima del hombro */
  camara(){if(m.k<.004&&!(m.kb>.004))return;const k=ss(0,1,m.k),v=M.cam.aspect<1,g=m.est==='nada'||m.est==='abre'&&m.t<SUEL?c.g:m.g,F=[sin(g),cos(g)],Z=[cos(g),-sin(g)],C=M.cam,p=C.position.clone(),q=C.quaternion.clone(),q0=v?[-.04,2.12,.94,.0,.0,1.42]:[-.02,1.52,.70,.01,.02,1.02],y=lp(c.ys,m.est==='nada'?c.ys:YP[24]||c.ys,.6);
   C.position.set(c.x+Z[0]*q0[0]+F[0]*q0[2],y+q0[1],c.z+Z[1]*q0[0]+F[1]*q0[2]);C.up.set(0,1,0);C.lookAt(c.x+Z[0]*q0[3]+F[0]*q0[5],y+q0[4],c.z+Z[1]*q0[3]+F[1]*q0[5]);
   C.position.lerp(p,1-k);C.position.y+=.25*sin(k*PI)*(m.est==='cierra'?0:1)*.4;C.quaternion.slerp(q,1-k);
   // al comer y al beber se le ve la cara. Va después de volver: así sirve también sin la capa tendida (el manantial)
   if(m.kb>.004){const kb=ss(0,1,m.kb),p1=C.position.clone(),r1=C.quaternion.clone(),d=v?1.35:1,[a,b,h,fo,ay]=m.agua?[m.agua*1.62,.92,1.02,.50,.50]:[-.98,1.12,1.30,.24,.84],X=c.x+Z[0]*a*d+F[0]*b*d,Y=c.z+Z[1]*a*d+F[1]*b*d;C.position.set(X,max(y+h,M.alt(X,Y)+.45),Y);C.lookAt(c.x+F[0]*fo,y+ay,c.z+F[1]*fo);C.position.lerp(p1,1-kb);C.quaternion.slerp(r1,1-kb)}C.updateMatrixWorld();om?.camara(m.dt||.016);/* tumbado el móvil se ve desde sus ojos: sin su pelo por medio */if(!(om?.kc()>0)&&!om?.tapa())so.sinCabeza=!v&&m.k>.94}});
 const tmp=new T.Matrix4(),e9=new T.Euler(0,0,0,'YXZ'),om=PZ?obrador({M,s,so,po,PZ,bolsa:B,di,son:pon||((n,o)=>son(n,o?.vol)),vibra,capa:{rumbo:()=>m.g,
  bajo:(x,y)=>m.bajo(x,y),suelo:p=>{const X=p.x-m.x,Z=p.z-m.z,x=X*cos(m.g)-Z*sin(m.g),z=X*sin(m.g)+Z*cos(m.g);return abs(x)<AN/2&&abs(z)<FO/2?tY(x,z):M.alt(p.x,p.z)},
  dentro:i=>{const a=m.items.get(i)?.g.userData.monta?.o;if(!a)return null;a.updateMatrix();return a.matrix.clone()},
  /** dónde está ahora, y dónde le toca estar */mat(i,o){const q=m.items.get(i);if(!q)return false;q.g.updateMatrix();o.copy(q.g.matrix);return true},sitio(i,o){const q=m.items.get(i);if(!q?.sl)return false;const[x,z]=mun(q.sl[0],q.sl[1]);o.makeRotationFromEuler(e9.set(0,m.g+q.rd+(q.k==='anfora'?.25:0),0)).setPosition(x,tY(q.sl[0],q.sl[1])+.004+(q.sl[2]||0),z);return true},
  saca(i){const q=m.items.get(i);if(q){q.fuera=1;q.g.visible=false;m.ult=q.sl?[q.sl[0],q.sl[1],q.rd]:null}},mete(i){const q=m.items.get(i);if(!q||!q.fuera)return;q.fuera=0;const o=B.da(i);if(o&&(q.fi!==firma(o)||q.k!==o.k))this.rehaz(q);const[x,z]=mun(q.sl[0],q.sl[1]);q.p.set(x,tY(q.sl[0],q.sl[1])+.004+(q.sl[2]||0),z);q.r=q.rd;q.e=q.ed=1;q.al=0;q.sale=0;q.mano=null},
  rehaz(q){const o=B.da(q.o.i);if(!o)return;const h=dibuja(o);h.o.visible=q.g.visible;limpia(q.h);Object.assign(q,{h,g:h.o,o,k:o.k,fi:firma(o)});M.e.add(h.o)},
  /** una que se gasta: si ya se nota, se dibuja otra vez */sucio(i){const q=m.items.get(i),o=B.da(i);if(q&&o&&q.fi!==firma(o))this.rehaz(q)},
  /** la bolsa ha cambiado: lo que ya no está se quita, y lo nuevo coge sitio (escondido, hasta que llega de las manos) */
  repasa(){let nu=[],an=0;for(const[i,q]of m.items)if(!B.da(i)){if(q.sl&&mide(q.o).w>an){an=mide(q.o).w;m.ult=[q.sl[0],q.sl[1],q.rd]}borra(i)}for(const o of B.lista)if(!m.items.has(o.i)){const q=nuevo(o,manosEn());q.fuera=1;nu.push(q)}else this.sucio(o.i);nu.sort((a,b)=>mide(b.o).w-mide(a.o).w);for(const q of nu){const h=hueco(q.o,m.ult&&mide(q.o).w>.4?m.ult:null);if(h){q.sl=[h[0],h[1],0];q.rd=h[2]}else{coloca()}}}}}):null;m.om=om;m.trabaja=()=>!!om?.trabaja();m.dedo=(...a)=>om?.dedo(...a);m.doble=()=>om?.doble();m.pista=()=>om?.pista();
 const lpv=(a,b,t)=>a.map((x,i)=>lp(x,b[i],t));
 // ---- lo que hace con las manos: juntar, comer, beber ----
 const actua=(dt,o)=>{const A=m.acto;if(!A)return;A.t+=dt;const t=A.t,mu=manosEn(),una=(n,z,f)=>{if(t>=z&&!A[n]){A[n]=1;f()}};o.vivo=14;
  if(A.que==='junta'){const f=t<1.05&&(A.r||t<.62);if(f){const w=ss(.30,.45,t)*(A.r?1:.6),x=.085+.030*sin(t*21)*w,y=.60+.018*sin(t*26+1)*w;o.L=[x,y,.46];o.R=[-x,y-.01,.46]}A.L.forEach((q,i)=>{if(f){const d=(i-(A.L.length-1)/2)*.05;q.mano=[mu[0]+cos(m.g)*d,mu[1]-.02+.02*i,mu[2]-sin(m.g)*d];q.ed=.92}else if(!A.r)q.mano=null});
   una('s1',.36,()=>son(A.r?A.r.k==='arpon'?'lasca':'ata':'no'));if(A.r){una('hace',.74,()=>{const r=B.junta(A.a.o.i,A.b.o.i);if(!r)return;for(const i of r.gasta)borra(i);for(const q of A.L)if(m.items.has(q.o.i))q.mano=null;const q=nuevo(B.da(r.i),mu);q.e=.75;q.mano=mu;A.n=q;coloca();di(COSAS[r.k].n);m.ev.push({t:'junta',k:r.k})});if(A.n)A.n.mano=t<1.25?mu:null}
   if(t>(A.r?1.45:.80)){m.acto=null;for(const q of m.items.values())q.mano=null;if(!A.r)m.ev.push({t:'no'})}}
  else{const q=A.a,b=boca(),be=A.que==='bebe',fin=be?2.5:1.75,k=ss(.18,.62,t)*ss(fin-.1,fin-.55,t);
   // la mano la coge de la tela, la lleva a la boca y vuelve
   const pt=be?[b[0]+sin(m.g)*.160,b[1]+.095,b[2]+cos(m.g)*.160]:[b[0]+sin(m.g)*.035,b[1]-.005,b[2]+cos(m.g)*.035],h=alMundo(c,[-.02,.62,.44]),z=lpv(h,pt,k);if(!A.no)q.mano=z;q.ed=be?.98:.92;const e=alCuerpo(c,...z);const hy=be?-.045+.055*k:-.045-.03*k;o.R=[e[0]-.085,e[1]+hy,e[2]-.02];if(be)o.L=[e[0]+.085,e[1]+hy,e[2]-.02];o.cabeza=.9-.95*k;q.tum=be?k:0;
   una('s1',.66,()=>son(be?'bebe':'muerde'));if(!be)una('s2',1.10,()=>son('muerde',.8));una('ya',be?1.95:1.18,()=>{const n=q.k;if(be?B.bebe(q.o.i):B.come(q.o.i)){A.no=1;if(!be)q.ed=.01;m.ev.push({t:be?'bebe':'come',k:n})}});if(t>=fin){borra(q.o.i);coloca();m.acto=null}}};
 // cada cosa va a su sitio, o a las manos; la elegida se levanta un poco; el viento las mueve
 const E_=new T.Euler(0,0,0,'YXZ'),vb=V();const mueve=dt=>{const ra=M.racha(m.x,m.z),tr=om?.trabaja(),hov=tr?om.br(vb)?m.bajo((om.cu[0]/innerWidth)*2-1,1-om.cu[1]/innerHeight*2):null:m.lista&&m.usaCur&&!m.acto?m.bajo(...m.cur):null;m.dt=dt;for(const q of m.items.values()){if(q.fuera)continue;if(q.sale>0){q.sale-=dt;continue}q.g.visible=true;const e=m.sel===q?1:hov===q?.28:0;q.al+=(e-q.al)*(1-exp(-dt*11));let ci=m.est==='cierra'?ss(.08,.48,m.t):0;
    if(q.mano)q.d.set(...q.mano);else if(q.sl){const[x,z]=mun(q.sl[0]*(1-.55*ci),q.sl[1]*(1-.55*ci));q.d.set(x,tY(q.sl[0],q.sl[1])+.004+(q.sl[2]||0)+.115*q.al,z)}
    const lj=hypot(q.d.x-q.p.x,q.d.z-q.p.z),k=1-exp(-dt*(q.mano?11:8.5));q.p.x+=(q.d.x-q.p.x)*k;q.p.z+=(q.d.z-q.p.z)*k;q.p.y+=(q.d.y+(q.mano?0:min(.22,lj*.55))-q.p.y)*k;q.r+=(q.rd-q.r)*k;q.e+=((q.ed??1)-q.e)*(1-exp(-dt*9));if(!q.mano)q.ed=1;
    const li=/yesca|tela|vela/.test(q.k)?1:.22,wi=li*(.012+.075*ra),t=tv*(3.1+q.fa%1)+q.fa;q.gi=m.g+q.r+(q.k==='anfora'?.25:0);q.g.position.copy(q.p);
    E_.set(-.30*q.al+wi*sin(t*1.7)*.5-(q.tum||0)*(-.62),q.gi+PI*ss(0,.8,q.tum||0)+wi*sin(t),wi*.8*sin(t*1.3+1)+.05*q.al*sin(tv*2.1),'YXZ');q.g.quaternion.setFromEuler(E_);q.g.scale.setScalar(max(.01,q.e*(1-ci)));if(q.g.userData.som)q.g.userData.som.visible=!q.mano&&q.al<.5&&lj<.05}
   if(br&&tr){if(om.br(vb)){br.position.copy(vb);br.material.opacity=.5;br.scale.setScalar(.055)}else br.material.opacity*=.8}
   else if(br&&m.lista&&m.sel){const p=m.sel.p;br.position.set(p.x,p.y+.03,p.z);br.material.opacity=.34*m.sel.al;br.scale.setScalar(.30)}
   else if(br&&m.lista&&m.usaCur){const v=V(m.cur[0],m.cur[1],.5).unproject(M.cam).sub(M.cam.position).normalize(),o=M.cam.position,h=YP[24]+.07,t=(h-o.y)/(v.y||-1);if(t>0&&t<4){br.position.copy(o).addScaledVector(v,t*.96);br.material.opacity=.55;br.scale.setScalar(.13)}}};
 // ---- los hilos ---- (al volver a los hombros, capa.js la cose de nuevo y la diferencia se apaga sola)
 const cose=(dt,cc)=>{m.hizo.cose=1;D.set(P);te.olvida();paso0(dt,cc);for(let a=0;a<N*3;a++)OF[a]=D[a]-P[a];of=1};
 te.paso=(dt,cc)=>{if(m.est==='cierra'&&m.t>=PONE&&!m.hizo.cose){cose(dt,cc);return}if(m.est==='nada'||m.est==='abre'&&m.t<SUEL||m.est==='cierra'&&m.t>=PONE){if(of>0)of=max(0,of-dt*2.7);paso0(dt,cc);return}
  if(m.est==='abre'){if(!m.hizo.quita){m.hizo.quita=1;sitio();Q.set(P)}const t=m.t,ma=mano(ECHA,t),su=ss(1.62,2.45,t),e=ss(.9,1.9,t);// en el aire: de las manos hacia delante, hinchada; luego cae y se va posando
   const L=alMundo(c,ma[0]),R=alMundo(c,ma[1]),ext=ss(1.0,1.55,t);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=i/(W-1),v=j/(H-1),a=(j*W+i)*3,F=v*FO*ext,bu=sin(PI*min(1,v*1.02))*(.34*(1-su)**1.4)*(.45+.55*sin(PI*u)),on=.05*sin(v*7.5-t*11)*v*(1-su);const x=lp(R[0],L[0],u)+(u-.5)*.10*v*cos(m.g)+sin(m.g)*F,z=lp(R[2],L[2],u)-(u-.5)*.10*v*sin(m.g)+cos(m.g)*F,y=lp(R[1],L[1],u)-v*.62*ext*(1-su)-(1-ext)*v*.5+bu+on;D[a]=lp(x,D0[a],su);D[a+1]=lp(y,D0[a+1]+bu*.8,su);D[a+2]=lp(z,D0[a+2],su)}
   tela(dt,t<2.02?cuelga(ma,ss(SUEL,.95,t)):null,t<1.02?0:lp(2.5,26,ss(1.02,2.3,t)),e);if(t>2.2){const k=1-exp(-dt*lp(4,22,ss(2.2,2.5,t)));for(let a=0;a<N*3;a++)P[a]+=(D0[a]-P[a])*k}return}
  if(m.est==='puesta'){// en el suelo: el viento levanta los bordes
   const ra=M.racha(m.x,m.z),t=tv,k=1-exp(-dt*14);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=i/(W-1)*2-1,v=j/(H-1)*2-1,a=(j*W+i)*3,bo=max(abs(u),abs(v)),q=ss(.70,1,bo)*(.004+.050*ra)*max(0,.35+.65*sin(t*(5.2+2*ra)+u*4.1-v*3.3))+ra*.004*sin(t*9+u*13+v*7);for(let z=0;z<3;z++){const y=D0[a+z]+(z===1?q:0);P[a+z]+=(y-P[a+z])*k}}Q.set(P);return}
  {// la recoge: lo de lejos se dobla encima, las cuatro puntas al medio, y al hombro
   const t=m.t,f=ss(.12,.52,t),b=ss(.42,.86,t),ma=mano(COGE_,t),L=alMundo(c,ma[0]),R=alMundo(c,ma[1]),me=L.map((x,i)=>(x+R[i])/2);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=i/(W-1)-.5,v=j/(H-1)-.5,a=(j*W+i)*3,cer=max(0,v)*2,z=v>0?lp(v,-.18*cer,f):v,y=v>0?sin(PI*min(1,f*1.02))*.34*cer+.05*f*cer:0,[X,Z]=mun(u*AN*(1-.30*f),z*FO);const h=a+1,gx=me[0]+cos(m.g)*u*.34+sin(m.g)*(.05-.13*(v+.5)),gz=me[2]-sin(m.g)*u*.34+cos(m.g)*(.05-.13*(v+.5)),gy=me[1]-.03-.36*(v+.5)*(1-abs(u))-.10*abs(sin(u*17));D[a]=lp(X,gx,b);D[h]=lp(alto(u*AN*.7,z)+.03+y+.012*sin(u*15+v*4),gy,b);D[a+2]=lp(Z,gz,b)}
   tela(dt,null,lp(9,24,b),1-b);
  }};
 te.pinta=(...a)=>{if(of>0&&(m.est==='nada'||m.est==='cierra'&&m.hizo.cose)){const k=of*of*(3-2*of);for(let i=0;i<N*3;i++)P[i]+=OF[i]*k;pinta0(...a);for(let i=0;i<N*3;i++)P[i]-=OF[i]*k}else pinta0(...a);
  // tendida, el sol le entra de lado: se le marcan los dobleces, que si no parece un cartón
  const w=m.est==='abre'?ss(1.5,2.4,m.t):m.est==='puesta'?1:m.est==='cierra'?ss(.8,.3,m.t):0;if(w>0){const n=a[1],k=a[2],L=M.W.L.value;for(let i=0;i<n.length;i+=3){const s_=n[i+1]<0?-1:1,d=(n[i]*L.x+n[i+1]*L.y+n[i+2]*L.z)*s_-L.y,q=cl(1.50+1.9*d+.5*(abs(n[i+1])-1),.45,2.3);for(let c=0;c<3;c++)k[i+c]=lp(k[i+c],q,w)}}};
 return m}
