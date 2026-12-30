// Las ruinas de la ciudad sin nombre, por piezas: muros, tinajas, brocal, vigas y cascotes. Devuelve números; el color lo pone piedra.js.
// Una malla por barrio (muros) y otra para las cosas. paso = metros entre cortes del muro: ,5 de cerca · 1 a media distancia · 2 de lejos.
// aU = (metros a lo largo, metros desde el suelo, qué es, sombra de rincón). qué es: 0 muro · 1 piedra de estatua · 2 barro cocido · 3 madera · 4 cascote
import {fb,ss,lp,cl} from './terreno.js';
const saco=()=>({P:[],N:[],U:[],I:[]}),dado=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
export {saco,dado};
const GR=.56; // grueso del muro
const HI=.156; // alto de una hilada de adobe: los derrumbes bajan a escalones
/** un muro de (x0,z0) a (x1,z1); alto(x,z) = lo que queda en pie; suelo(x,z) */
export function muro(G,x0,z0,x1,z1,alto,suelo,paso=.5,gr=GR,tope=9){
 const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/paso)),dx=(x1-x0)/L,dz=(z1-z0)/L,nx=-dz,nz=dx,ali=paso>1?1:paso>.6?2:3,m=paso>1?0:1,Q=paso>1?3:1; // de lejos, escalones más gordos y tramos iguales juntos
 const altura=d=>{const x=x0+dx*d,z=z0+dz*d;let h=Math.min(tope,alto(x,z));if(h<=0)return 0;h+=(fb(x*.9+7,z*.9,2)-.375)*Math.min(1.5,h*1.4);if(h<.10)return 0;return Math.max(1,Math.round(h/(HI*Q)))*HI*Q};
 let ant=null,ult=0;const fila=(d,h,des)=>{const x=x0+dx*d,z=z0+dz*d,y=suelo(x,z),o=G.P.length/3,ju=(k,v)=>m*(fb(x*2.1+k*9,z*2.1+v*7+k*3,2)-.375)*.11*(.3+v);
  const V=[];for(let i=0;i<=ali;i++)V.push(i/ali);const cara=s=>V.map(v=>[s*(gr*.5*(1.14-.18*v-.05*ss(.8,1,v))+ju(s,v)),v===1?h*.985:v*h,s,v]);
  const A=cara(1),B=cara(-1).reverse(),T=paso<2?[[ju(8,1)*2,h+.05+.09*m*fb(x*3,z*3,2),0,1]]:[];
  for(const[e,b,s,v]of[...A,...T,...B]){G.P.push(x+dx*des+nx*e,y+b-(v===0?.14:0),z+dz*des+nz*e);const u=s===0?1:v===1?(paso<2?.30:.55):.04,l=Math.hypot(s*(1-u),u)||1;G.N.push(nx*s*(1-u)/l,u/l,nz*s*(1-u)/l);G.U.push(d+x0+z0,b,0,lp(.42,1,ss(0,.9,b)))}return[o,A.length+T.length+B.length]};
 const tapa=(o,q,inv)=>{const a=G.P.length/3,k=inv?-1:1;for(let i=0;i<q;i++){const p=(o+i)*3,b=G.U[(o+i)*4+1];G.P.push(G.P[p],G.P[p+1],G.P[p+2]);G.N.push(dx*k,0,dz*k);G.U.push((G.P[p]-x0)*nx+(G.P[p+2]-z0)*nz+x0,b,0,lp(.42,1,ss(0,.9,b)))}for(let i=1;i<q-1;i++)inv?G.I.push(a,a+i,a+i+1):G.I.push(a,a+i+1,a+i)};
 const une=(a,b)=>{for(let k=0;k<b[1]-1;k++){const p=a[0]+k,q=b[0]+k;G.I.push(p,p+1,q,p+1,q+1,q)}};
 if(paso>=2){// de lejos: una tira sin escalones ni tapas, y solo un corte donde cambia el alto
  let p=0,u=0;for(let i=0;i<=n;i++){const h=i<n?altura(L*(i+.5)/n):0,d=L*i/n;if(!h&&!p)continue;if(h===p&&d-u<9)continue;const f=fila(cl(d,.01,L-.01),h&&p?(h+p)/2:h||p,0);if(p)une(ant,f);ant=f;u=d;p=h}return}
 for(let i=0;i<n;i++){const d=L*(i+.5)/n,h=altura(d),j=m*(fb((x0+d)*3.7,z0*3.7+i,2)-.375)*paso*.7;if(!h){if(ant&&ant[3]){const c=fila(L*i/n-.002,ant[2],0);une(ant,c);ant=c}if(ant)tapa(ant[0],ant[1],false);ant=null;continue}
  if(ant&&!m&&ant[2]===h&&L*(i+1)/n-ult<6&&i<n-1){ant[3]=L*(i+1)/n;continue}
  if(ant&&ant[3]){const c=fila(L*i/n-.002,ant[2],0);une(ant,c);ant=[c[0],c[1],ant[2]]}ult=L*i/n;
  const de=i?L*i/n+(m?(fb(i*7.3+x0,z0,1)-.25)*paso*.8:0):0;let a=fila(Math.max(0,de),h,0);if(!ant)tapa(a[0],a[1],true);else if(ant[2]!==h){/* escalón: cara vertical */const b=fila(Math.max(0,de),ant[2],0);une(ant,b);h>ant[2]?tapa(a[0],a[1],true):tapa(b[0],b[1],false)}else une(ant,a);
  const f=L*(i+1)/n+(m&&i<n-1?(fb((i+1)*7.3+x0,z0,1)-.25)*paso*.8:0);const fin=fila(f-.002,h,0);une(a,fin);ant=[fin[0],fin[1],h]}
 if(ant)tapa(ant[0],ant[1],false)}
/** los muros de una casa de 20 × 16 m con su patio. ruina(x,z) ya trae puertas y derrumbes */
export function casa(G,c,ruina,suelo,paso=.5){const e=.24,{x0,x1,z0,z1}=c,W=(a,b,p,q)=>muro(G,a,b,p,q,ruina,suelo,paso);
 W(x0+e,z0+e,x1-e,z0+e);W(x1-e,z0+e,x1-e,z1-e);W(x1-e,z1-e,x0+e,z1-e);W(x0+e,z1-e,x0+e,z0+e);W(x0+10,z0+.5,x0+10,z0+5.6);W(x0+.5,z0+6,x1-.5,z0+6);W(x0+6,z0+6.4,x0+6,z1-.5)}
/** torno: perfil [radio, alto][] */
export function torno(G,x,y,z,perf,n=14,que=2,inc=0,g=0){const o=G.P.length/3,ci=Math.cos(inc),si=Math.sin(inc),cg=Math.cos(g),sg=Math.sin(g),gi=(a,b,c)=>{const p=a*ci-b*si,q=a*si+b*ci;return[p*cg-c*sg,q,p*sg+c*cg]};
 perf.forEach(([r,h],i)=>{const a=perf[Math.max(0,i-1)],b=perf[Math.min(perf.length-1,i+1)],tx=b[0]-a[0],ty=b[1]-a[1],l=Math.hypot(tx,ty)||1;for(let k=0;k<=n;k++){const w=k/n*6.2832,c=Math.cos(w),s=Math.sin(w),p=gi(c*r,h,s*r),q=gi(c*ty/l,-tx/l,s*ty/l);G.P.push(x+p[0],y+p[1],z+p[2]);G.N.push(...q);G.U.push(w*.5+x,p[1],que,lp(.5,1,ss(0,.35,p[1])))}});
 for(let i=0;i<perf.length-1;i++)for(let k=0;k<n;k++){const a=o+i*(n+1)+k,b=a+n+1;G.I.push(a,b,a+1,a+1,b,b+1)}}
export const TINAJA=[[.0,.02],[.16,.0],[.30,.22],[.40,.52],[.40,.78],[.30,1.0],[.19,1.10],[.18,1.16],[.24,1.21],[.21,1.21],[.15,1.14],[.14,.9]];
export const CUENCO=[[.0,.01],[.07,.0],[.16,.06],[.21,.13],[.19,.13],[.13,.06],[.0,.03]];
export const BROCAL=[[1.02,-.2],[1.02,.50],[.98,.58],[.74,.58],[.70,.52],[.70,-1.6]];
/** bulto de barro o piedra, con las caras rotas */
export function trozo(G,x,y,z,sx,sy,sz,g,az,que=4){const o=G.P.length/3,c=Math.cos(g),s=Math.sin(g),K=[];for(let i=0;i<8;i++)K.push([(i&1?1:-1)*sx*(.75+.4*az()),(i&2?1:-1)*sy*(.75+.4*az()),(i&4?1:-1)*sz*(.75+.4*az())]);
 for(const f of[[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]]){const[a,b,d]=[K[f[0]],K[f[1]],K[f[2]]],u=[0,1,2].map(i=>b[i]-a[i]),v=[0,1,2].map(i=>d[i]-a[i]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(q=>q/l);const p=G.P.length/3;for(const i of f){const q=K[i];G.P.push(x+q[0]*c-q[2]*s,y+q[1]+sy*.55,z+q[0]*s+q[2]*c);G.N.push(n[0]*c-n[2]*s,n[1],n[0]*s+n[2]*c);G.U.push(x+q[0]+z,q[1]+sy,que,lp(.5,1,ss(-sy,sy,q[1])))}G.I.push(p,p+1,p+2,p,p+2,p+3)}}
/** viga caída o en pie */
export function viga(G,a,b,r=.09){const d=[0,1,2].map(i=>b[i]-a[i]),L=Math.hypot(...d),t=d.map(v=>v/L),u=Math.abs(t[1])>.9?[1,0,0]:[-t[2],0,t[0]],lu=Math.hypot(...u),e=u.map(v=>v/lu),f=[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],o=G.P.length/3,n=7,m=4;for(let i=0;i<=m;i++)for(let k=0;k<=n;k++){const w=k/n*6.2832,R=r*(1+.16*Math.sin(w*3+i))*(i===m?.7:1),c=Math.cos(w),s=Math.sin(w),q=[0,1,2].map(j=>e[j]*c+f[j]*s);G.P.push(...[0,1,2].map(j=>a[j]+d[j]*i/m+q[j]*R));G.N.push(...q);G.U.push(L*i/m,.6+w*.12,3,1)}for(let i=0;i<m;i++)for(let k=0;k<n;k++){const p=o+i*(n+1)+k,q=p+n+1;G.I.push(p,p+1,q,p+1,q+1,q)}}
