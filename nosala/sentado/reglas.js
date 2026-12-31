// El Sentado por dentro, como mundo que se trepa: la piedra, los agarres, la losa que se mueve y lo que se abre. Solo números (corre en Node).
// Local del gigante: +z hacia donde mira, +x a su izquierda, y = 0 el pie.
import * as I from './interior.js';import {rejilla,mundoPiedra,siembra} from '../trepa/mundo-piedra.js';
const {sin,PI,hypot,exp}=Math;
/** J = recorrido-local.json */
export function sentado(J){
 const base=rejilla(p=>Math.min(I.piedra(p,'lengua'),p[0]+17.4),I.CAJA_I,.12),E={atada:true,d:-1.3,v:0,t:0,mirador:false};
 const L=I.LENGUA,losa=p=>{const x=p[0]-L.x-E.d,z=p[2]-L.z;if(x>2||x<-2||z>1.4||z<-1.4||p[1]<9)return Math.max(.5,hypot(Math.max(0,Math.abs(x)-1.5),Math.max(0,Math.abs(z)-.8)));return I.lengua(p,E.d)};
 const ver={d:base},P=mundoPiedra({d:base,H:[],R:[]});
 /** los filos: donde acaba la piedra y cabe subirse. Se miden sobre la piedra de verdad, en trozos de medio metro */
 const filos=(id,a,b,y,n,ho=1.4)=>{const o=[],l=hypot(b[0]-a[0],b[1]-a[1]),N=Math.max(1,Math.round(l/.55)),t=[(b[0]-a[0])/l,(b[1]-a[1])/l];for(let i=0;i<N;i++){const u=(i+.5)/N*l,c=[a[0]+t[0]*u,a[1]+t[1]*u];for(let q=0;q<ho;q+=.03){const en=k=>P.alt(c[0]-n[0]*k,c[1]-n[1]*k,y+.3),h=en(q);if(h>y-.6&&h<y+.7){const Y=en(q+.4);if(Math.abs(Y-y)>.7)continue;if(h<Y-.24)continue;const e=id==='mi'?q+.02:q-.02,X=c[0]-n[0]*e,Z=c[1]-n[1]*e,m=.5*l/N,H_=Math.min(Y,h);o.push({id:id+i,a:[X-t[0]*m,H_,Z-t[1]*m],b:[X+t[0]*m,H_,Z+t[1]*m],n:[...n],borde:true});break}}}return o};
 const H=[];for(const q of J.agarres){const h=structuredClone(q);if(h.tipo==='relieve'){const r=siembra(h,base),y=Math.max(...r.map(q=>q.a[1]))-.3;for(const q of r)if(q.a[1]>y)q.borde=true;H.push(...r);continue}if(h.tipo==='viga'){continue}
  /* la chimenea se sube por una soga vieja: en un hueco así el cuerpo agarra de verdad */if(h.tipo==='chimenea'){h.tipo='cuerda';h.quieta=true;h.a[1]=10.62;h.b[1]=17.1;h.arriba=[13.1,15.98,-25.55]}
  if(h.id==='soga-mirador'){h.arriba=[6.75,19.2,-19.75];h.no=()=>!E.mirador}if(h.id==='soga-anilla'){h.arriba=[-7.2,10.5,-23.7];h.no=()=>E.atada}
  /* tensión tipo Uncharted en la losa oscilante: el saliente alto cruje, suelta polvo y cede tras 2,6 s si dudas */
  if(h.id==='mir-2')continue;if(h.id==='len-3'){h.floja=true;h.rompe=2.6;h.polvo=true}H.push(h)}
 /* ruta alternativa de parkour en el flanco del gigante: saltos encadenados con saliente quebradizo hacia la cornisa */
 H.push(
  {id:'pk-atajo-1',tipo:'canto',borde:false,floja:false,a:[-1.35,7.35,-24.92],b:[-.35,7.35,-24.95],n:[0,.12,.99],cal:true},
  {id:'pk-atajo-2',tipo:'canto',borde:false,floja:true,rompe:2.2,polvo:true,a:[-.25,8.65,-25.08],b:[.85,8.65,-25.12],n:[0,.12,.99],cal:true}
 );
 H.push(...filos('co',[1.75,-25.7],[1.75,-24.7],10,[1,0],.8),...filos('ga',[4.2,-25.6],[4.2,-24.3],10,[-1,0],.9),...filos('mi',[5.4,-21.8],[5.4,-19.4],19.2,[-1,0],.9),...filos('re',[-4.6,-20.6],[-1.2,-20.6],5.0,[0,1],2),...filos('ba',[-4.3,-13.6],[-4.3,-10.2],4,[1,0],.8),...filos('sa',[1.4,-24.2],[4.4,-24.2],16,[0,1],.8),...filos('de',[-8.2,-22.6],[-6.5,-22.6],10.5,[0,1],.9));
 /* donde se vuelve tras caer: lo más cerca posible, pero con suelo de sobra alrededor */const firme=(x,z,y)=>{const q=P.alt(x,z,y+.3);if(Math.abs(q-y)>.5||P.ocupa(x,z,.36,q))return null;for(let k=0;k<8;k++)if(Math.abs(P.alt(x+.34*Math.cos(k*PI/4),z+.34*sin(k*PI/4),q+.3)-q)>.35)return null;return q},R=J.descansos.map(({p})=>{for(let r=0;r<1.6;r+=.12)for(let k=0;k<(r?16:1);k++){const x=p[0]+r*Math.cos(k*PI/8),z=p[2]+r*sin(k*PI/8),q=firme(x,z,p[1]);if(q!==null)return[x,q,z,0]}return[p[0],P.alt(p[0],p[2],p[1]+.2),p[2],0]}),W=mundoPiedra({d:base,H,R,puestas:losa});W.vigas=J.agarres.filter(a=>a.tipo==='viga');W.E=E;W.J=J;
 const todo=[...W.RI];const pon=()=>{W.RI=todo.filter(h=>!h.no?.())};pon();
 for(const h of W.H)if(h.mueve){const a0=[...h.a],b0=[...h.b];h.anima=q=>{const x=a0[0]+E.d;q.d=[x-q.a[0],0,0];q.a=[x,a0[1],a0[2]];q.b=[b0[0]+E.d,b0[1],b0[2]]}}
 const mv=W.mueve;W.mueve=t=>{const dt=Math.min(.1,Math.max(0,t-W.t));if(!E.atada){E.t+=dt;/* al soltarse cae a un lado y coge su vaivén */const k=1-exp(-E.t*.9),o=-1.3*exp(-E.t*1.2);E.d=L.A*sin(2*PI*(E.t/4.4-.25))*k+o*(1-k)}mv(t)};
 W.desata=()=>{if(!E.atada)return false;E.atada=false;E.t=0;pon();return true};W.echa=()=>{if(E.mirador)return false;E.mirador=true;pon();return true};
 return W}
