// El pasto alto, tumbarse y el viento que guía. Sin pantalla.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {prado,LOMA_P,CALA_P,TALLA} from '../nosala/pasto.js';import {rumbos,soplo,ESPERA,quietud} from '../nosala/guia.js';import * as I from '../nosala/isla.js';import * as C from '../nosala/cala.js';import {ciego,RUIDO,RASTRO} from '../nosala/ciego.js';import {mundo,juega,BOTS} from './util/nosala-bots.mjs';
const {hypot,atan2,sin,cos,PI,max,min}=Math,P=prado(LOMA_P),W={...mundo,pasto:P.pasto,manchas:P.manchas},quieta=f=>{const a=console.warn;console.warn=()=>{};try{return f()}finally{console.warn=a}};
test('las manchas están donde se puede andar, fuera del camino, y hacen cadena hasta el árbol',()=>{assert.ok(LOMA_P.length>=5);
 for(const[x,z,a,b,,h]of LOMA_P){assert.ok(h>=1&&h<=1.4);assert.ok(I.borde(x,z)>8,`la de ${x},${z} está al borde: ${I.borde(x,z).toFixed(1)}`);assert.ok(P.pasto(x,z)>.9);assert.ok(I.camino(x,z)>b*.75,'el camino se queda libre')}
 // del fuego al árbol: nunca más de 16 m a cielo abierto entre una y otra
 const L=[[6.8,9.4],...LOMA_P.filter(q=>q[1]<10).sort((p,q)=>q[1]-p[1]),I.ARB];for(let i=1;i<L.length-1;i++){const[p,q]=[L[i-1],L[i]],d=hypot(p[0]-q[0],p[1]-q[1])-(p[2]||0)-q[3];assert.ok(d<16,`${p.slice(0,2)} → ${q.slice(0,2)}: ${d.toFixed(1)} m`)}
 for(const[x,z]of CALA_P)assert.ok(C.pared(x,z)<-1&&C.camino(x,z)>1.5,`cala ${x},${z}`)});
test('cuánto tapa: echado, del todo; agachado, bastante; de pie, poco; fuera, nada',()=>{for(const[x,z]of LOMA_P){assert.equal(P.tapa(x,z,'tumba'),1);const a=P.tapa(x,z,'agach'),p=P.tapa(x,z,'pie');assert.ok(a>.7&&a<1.001,`agachado ${a}`);assert.ok(p>.2&&p<.75&&p<a,`de pie ${p}`)}assert.equal(P.tapa(40,40,'tumba'),0);assert.ok(TALLA.tumba<TALLA.agach);
 // recibe cualquier lista: no sabe nada de la loma
 const Q=prado([[100,200,5,3,0,1.2]]);assert.ok(Q.pasto(100,200)>.9);assert.equal(Q.pasto(0,0),0)});
const noche=(x,z,o={},op={})=>{const N=ciego({mundo:W,semilla:7,hoguera:[6.8,9.4],...op});Object.assign(N.c,{x:x+6,z,hum:'ronda',meta:{x:x+6,z}});N.viento.sig=999;return{N,e:{x,z,g:0,v:0,agach:true,tumba:false,...o}}};
test('tumbado suena la mitad que agachado; en el pasto, moverse suena más',()=>{assert.equal(RUIDO.tumba*2,RUIDO.agach);const[x,z]=LOMA_P[2],R=(X,Z,...a)=>{const{N}=noche(X,Z);N.ondas.length=0;N.pisa(X,Z,...a);return N.ondas[0].R},hie=W.mata(-4,-14);
 assert.ok(R(x,z,.6,true,true)<.55*R(x,z,.9,true));assert.ok(R(x,z,.9,true)>1.4*RUIDO.agach);assert.ok(Number.isFinite(hie))});
test('con la racha encima, el pasto entero suena y a ti no se te oye',()=>{const[x,z]=LOMA_P[2],{N}=noche(x,z);N.viento.f=1;N.viento.s=x*W.VIE[0]+z*W.VIE[1]+15;assert.ok(N.frente(x,z)>.9);N.ondas.length=0;N.pisa(x,z,.9,true);assert.ok(N.ondas[0].R<2.5)});
test('quieto y echado en el pasto no se le oye ni lo palpa, pero si lo pisa lo encuentra',()=>{const[x,z]=LOMA_P[2];{const{N,e}=noche(x,z,{tumba:true});let n=0;for(let i=0;i<30*40;i++){N.c.x=x+2.6;N.c.z=z;N.c.clip='tantea';N.c.hum='busca';N.c.busca=9;N.c.acto=null;N.c.punto=1;N.c.meta={x:x+2.6,z};N.paso(1/30,e);n+=N.suc.filter(q=>q.t==='toca'||q.t==='oido'||q.t==='suelta_aire').length}assert.equal(n,0)}
 {const{N,e}=noche(x,z,{tumba:true});N.paso(1/30,e);for(let i=0;i<30;i++)N.paso(1/30,e);N.c.x=x+.4;N.c.z=z+.5;N.c.hum='busca';N.c.busca=9;N.c.acto=null;N.c.punto=1;N.c.meta={x:x+.4,z:z+3};let t=0;for(let i=0;i<20;i++){N.paso(1/30,e);t+=N.suc.some(q=>q.t==='toca')}assert.ok(t>0,'le pisa y no se entera')}
 // fuera del pasto, el aire se acaba como siempre
 {const{N,e}=noche(20,-20);let s=0;for(let i=0;i<30*12;i++){N.c.x=60;N.paso(1/30,e);s+=N.suc.some(q=>q.t==='suelta_aire')}assert.ok(s>0)}});
const PA_=W,jue=(b,s,n={},max_=420)=>juega(b,s,{n:{mundo:PA_,...n},max:max_}).N;
const aMancha=(q,e)=>atan2(q[0]-e.x,q[1]-e.z);
export const TUMBADO=(i=2)=>(N,m,e)=>{const q=LOMA_P[i],d=hypot(q[0]-e.x,q[1]-e.z);if(d>.6&&!m.ya)return{a:aMancha(q,e),modo:d>14?'anda':'agach'};m.ya=1;e.tumba=true;return{agach:true}};
test('echarse toda la noche no es ganar: nadie gana sin moverse, y él pasa cerca y a veces lo encuentra',()=>{let gana=0,cerca=0,toca=0,n=60;for(let s=1;s<=n;s++){let m_=99;const f=TUMBADO(1+s%5),N=jue((N,m,e)=>{const o=f(N,m,e);if(m.ya)m_=min(m_,hypot(N.c.x-e.x,N.c.z-e.z));return o},s*7919,{},480);if(N.fin&&N.fin!=='muere')gana++;if(m_<5)cerca++;if(N.cuentas.heridas)toca++}
 assert.equal(gana,0);assert.ok(cerca>n*.4,`pasó cerca ${cerca} de ${n}`);assert.ok(toca>=n*.1,`lo encontró ${toca} de ${n}`);assert.ok(toca<n*.9,`demasiado: ${toca} de ${n}`)});
test('jugando bien se sigue ganando con las manchas puestas',()=>{let v=0;const n=60;for(let s=1;s<=n;s++){const N=jue(BOTS['con el viento'],s*7919);if(N.fin&&N.fin!=='muere')v++}assert.ok(v>n*.6,`salen vivos ${v} de ${n}`)});
// ---- el viento que guía ----
const {CIR}=JSON.parse(fs.readFileSync(new URL('util/nosala-loma.json',import.meta.url))),ocupa=(x,z,q=.28)=>CIR.some(([a,b,R])=>(x-a)**2+(z-b)**2<(R+q)**2),fuera=(x,z)=>x>112||z>61||mundo.borde(x,z)<4.8;
test('el viento lleva por donde se anda: ni por rocas ni por el borde, y llega',()=>{const R=rumbos({caja:[-52,-112,62,62],ocupa,fuera,alt:mundo.alt,camino:mundo.camino}),meta=[6.8,9.4];R.lista(meta);R.avanza(1e6);R.lista(meta);R.avanza(1e6);assert.ok(R.lista(meta));let s=5;const az=()=>(s=s*16807%2147483647)/2147483647;let n=0,ll=0;for(let i=0;i<400&&n<120;i++){let x=-30+80*az(),z=-90+145*az();if(fuera(x,z)||ocupa(x,z,.5))continue;n++;const d0=hypot(x-meta[0],z-meta[1]);let da=0;
  for(let k=0;k<24;k++){const S=R.senda(x,z);if(!S)break;for(const[a,b]of S.slice(1)){assert.ok(!ocupa(a,b,.2),`roca en ${a.toFixed(1)},${b.toFixed(1)}`);assert.ok(!fuera(a,b))}for(let q=1;q<S.length;q++)da+=hypot(S[q][0]-S[q-1][0],S[q][1]-S[q-1][1]);[x,z]=S.at(-1);if(hypot(x-meta[0],z-meta[1])<2.5){ll++;break}}
  assert.ok(da<d0*2.4+12,`rodeo de ${da.toFixed(0)} m para ${d0.toFixed(0)}`)}
 assert.ok(n>=100);assert.ok(ll>=n*.98,`llegan ${ll} de ${n}`)});
test('una pared en medio: el viento la rodea',()=>{const muro=(x,z,r=.3)=>Math.abs(z)<1+r&&x<8,R=rumbos({caja:[-20,-20,20,20],ocupa:muro,alt:()=>1});R.avanza(1e6);R.lista([0,8]);R.avanza(1e6);assert.ok(R.lista([0,8]));const S=R.senda(0,-8,60);assert.ok(S.some(p=>p[0]>7.5));assert.ok(S.every(p=>!muro(...p,.1)));assert.ok(hypot(S.at(-1)[0],S.at(-1)[1]-8)<2.5)});
test('el soplo se puede oír y no chasca al empezar ni al acabar',()=>{for(const m of soplo(24000).soplo.m){let k=0;for(const v of m)k=max(k,Math.abs(v));assert.ok(k>.7&&k<=.86);assert.ok(Math.abs(m[0])<.02&&Math.abs(m.at(-1))<.02)}assert.equal(ESPERA,2)});
test('parado: a los dos segundos de soltar el mando, aunque el cuerpo se meza; y no se corta',()=>{const q=quietud();let x=0,z=0,t=0,sopla=-1,corta=0;const dt=1/30;
 for(let i=0;i<30;i++){x+=1.4*dt;assert.equal(q(dt,x,z,true),0)}
 for(let i=0;i<30*9;i++){t+=dt;const fr=max(0,1.4-t*3);x+=fr*dt;/* el balanceo que se midió en el juego: hasta 0,35 m/s y 11 cm de deriva */const u=q(dt,x+.055*sin(t*5.5),z+.05*sin(t*3.1),false);if(u>=ESPERA&&sopla<0)sopla=t;else if(sopla>=0&&u<ESPERA)corta++}
 assert.ok(sopla>=1.95&&sopla<=2.8,`sopla a los ${sopla.toFixed(2)} s`);assert.equal(corta,0);
 // si algo se lo lleva, no está parado; y al volver a andar, tampoco
 assert.equal(q(dt,x+1,z,false),0);assert.equal(q(dt,x,z,true),0)});
test('arrastrarse por lo claro deja un surco que él puede seguir; entre el pasto, no',()=>{const va=(x,z,anda=true)=>{const{N,e}=noche(x,z,{tumba:true});for(let i=0;i<14;i++)N.pisa(x-i*.4,z,.6,true,anda);let n=0;for(let i=0;i<30*4;i++){N.c.x=x+.6;N.c.z=z;N.c.hum='ronda';N.c.alarma=0;N.c.sig=9;N.c.acto=null;N.c.meta={x:x+9,z};N.paso(1/30,{...e,x:x-14});n+=N.suc.filter(q=>q.t==='rastro').length;if(n)break}return[n,N.c.hum,N.c.cree.x]};
 let c=null;for(let x=0;x<30&&!c;x+=2)if([...Array(15)].every((_,i)=>P.pasto(x-i*.4,-20)<.05&&W.borde(x-i*.4,-20)>8))c=[x,-20];const r=va(...c);assert.equal(r[0],1);assert.equal(r[1],'busca');assert.ok(r[2]<c[0]-2,'sigue el surco hacia donde fue');assert.equal(va(...c,false)[0],0,'agachado no deja surco');assert.ok(RASTRO>10&&RASTRO<60)});
